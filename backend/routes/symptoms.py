from fastapi import APIRouter, HTTPException
from models.schemas import SymptomRequest
from services import groq_service as ai_service, storage_service
from ml import (
    predict_hypothyroid,
    predict_general_thyroid,
    is_hypothyroid_focused,
    get_hypothyroid_explanation,
    get_general_explanation
)
import logging

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/symptoms")
async def analyze_symptoms(request: SymptomRequest):
    """
    Analyze symptoms using hybrid ML + AI approach.
    Routes to appropriate model based on symptom profile.
    """
    if not request.symptoms:
        raise HTTPException(status_code=400, detail="At least one symptom is required.")

    symptoms_list = [{"name": s.name, "severity": s.severity.value} for s in request.symptoms]
    logger.info(f"Analyzing {len(symptoms_list)} symptoms for user {request.user_id}")

    ml_result = None
    ml_explanation = None
    
    try:
        # Step 1: Determine which ML model to use
        use_hypothyroid_model = is_hypothyroid_focused(symptoms_list)
        logger.info(f"Model selected: {'Hypothyroid' if use_hypothyroid_model else 'General'}")
        
        # Step 2: Get ML prediction
        try:
            if use_hypothyroid_model:
                ml_result = predict_hypothyroid(
                    symptoms=symptoms_list,
                    age=request.age,
                    gender=request.gender
                )
                ml_explanation = get_hypothyroid_explanation(ml_result)
            else:
                ml_result = predict_general_thyroid(
                    symptoms=symptoms_list,
                    age=request.age,
                    gender=request.gender
                )
                ml_explanation = get_general_explanation(ml_result)
            
            logger.info(f"ML prediction: {ml_result['condition']} ({ml_result['confidence']:.1f}%)")
        
        except Exception as ml_error:
            logger.error(f"ML prediction failed: {str(ml_error)}", exc_info=True)
            # Continue with AI-only analysis if ML fails
            ml_result = None
            ml_explanation = None
        
        # Step 3: Enhance with Groq AI for natural language explanation
        try:
            if ml_result:
                ai_result = await ai_service.analyze_symptoms_with_ml(
                    symptoms=symptoms_list,
                    age=request.age,
                    gender=request.gender,
                    notes=request.additional_notes,
                    ml_prediction=ml_result,
                    ml_explanation=ml_explanation
                )
            else:
                # Fallback to AI-only analysis
                logger.warning("Using AI-only analysis (ML unavailable)")
                ai_result = await ai_service.analyze_symptoms(
                    symptoms=symptoms_list,
                    age=request.age,
                    gender=request.gender,
                    notes=request.additional_notes
                )
        except Exception as ai_error:
            logger.error(f"AI analysis failed: {str(ai_error)}", exc_info=True)
            raise HTTPException(
                status_code=502,
                detail={
                    "error": "AI analysis failed",
                    "message": str(ai_error),
                    "ml_available": ml_result is not None
                }
            )
        
        # Step 4: Merge ML and AI results
        result = {**ai_result}
        
        if ml_result:
            result["ml_prediction"] = {
                "condition": ml_result["condition"],
                "confidence": ml_result["confidence"],
                "model_used": ml_result["model_used"]["model_name"],
                "model_accuracy": ml_result["model_used"]["accuracy"],
            }
            result["hybrid_analysis"] = True
        else:
            result["hybrid_analysis"] = False
            result["note"] = "ML prediction unavailable, using AI-only analysis"
        
        logger.info("Analysis complete")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail={
                "error": "Internal server error",
                "message": str(e)
            }
        )

    # Persist to history
    try:
        inputs = {
            "symptoms": symptoms_list,
            "age": request.age,
            "gender": request.gender,
        }
        entry = storage_service.save_analysis(
            user_id=request.user_id,
            analysis_type="symptoms",
            result=result,
            inputs=inputs,
        )
        logger.info(f"Analysis saved with ID: {entry['id']}")
    except Exception as storage_error:
        logger.error(f"Failed to save to history: {str(storage_error)}")
        # Don't fail the request if storage fails
        entry = {"id": "unsaved"}

    return {"entry_id": entry["id"], "result": result}
