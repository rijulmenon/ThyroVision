"""
General thyroid prediction using the multi-class LightGBM model.
Broader coverage (~68-73% accuracy) for comprehensive thyroid screening.
"""
import numpy as np
import logging
from typing import Dict, List, Any, Optional
from .model_utils import (
    get_general_thyroid_model,
    get_label_encoder,
    calculate_confidence,
    map_condition_to_standard,
    determine_risk_level,
    get_model_metadata
)
from .feature_schema import (
    prepare_general_thyroid_features,
    GENERAL_THYROID_FEATURES,
    get_feature_info
)

logger = logging.getLogger(__name__)


def predict_general_thyroid(
    symptoms: Optional[List[Dict[str, str]]] = None,
    blood_markers: Optional[List[Dict[str, Any]]] = None,
    age: Optional[int] = None,
    gender: Optional[str] = None
) -> Dict[str, Any]:
    """
    Predict thyroid condition using the general multi-class model.
    
    Args:
        symptoms: List of symptom dictionaries (optional)
        blood_markers: List of blood marker dictionaries (optional)
        age: Patient age (optional)
        gender: Patient gender (optional)
    
    Returns:
        Dictionary with prediction results including:
        - condition: predicted thyroid condition
        - confidence: 0-100
        - risk_level: Normal/Mild/Moderate/Severe/Urgent
        - model_used: metadata about the model
        - all_predictions: top 3 predictions with probabilities
    """
    try:
        logger.info("Starting general thyroid prediction...")
        
        # Load model and label encoder
        model = get_general_thyroid_model()
        label_encoder = get_label_encoder()
        logger.info("Models loaded successfully")
        
        # Prepare features using centralized schema
        features_df = prepare_general_thyroid_features(symptoms, blood_markers, age, gender)
        logger.info(f"Features prepared: shape={features_df.shape}")
        
        # Convert to numpy array for prediction
        features = features_df.values
        
        # Make prediction
        prediction = model.predict(features)[0]
        logger.info(f"Raw prediction: {prediction}")
        
        # Get probability scores
        try:
            probabilities = model.predict_proba(features)[0]
            confidence = calculate_confidence(probabilities)
            logger.info(f"Confidence: {confidence:.2f}%")
            
            # Get top 3 predictions
            top_indices = np.argsort(probabilities)[-3:][::-1]
            all_predictions = [
                {
                    'condition': label_encoder.inverse_transform([idx])[0],
                    'probability': float(probabilities[idx]) * 100
                }
                for idx in top_indices
            ]
            logger.info(f"Top predictions: {[p['condition'] for p in all_predictions]}")
        except (AttributeError, Exception) as e:
            # Model doesn't support predict_proba or label encoder issue
            logger.warning(f"Could not get probabilities: {str(e)}")
            confidence = 70.0
            all_predictions = []
        
        # Decode prediction
        try:
            condition_raw = label_encoder.inverse_transform([prediction])[0]
        except Exception as e:
            logger.warning(f"Label decoding failed: {str(e)}")
            condition_raw = str(prediction)
        
        # Map to standard condition format
        condition = map_condition_to_standard(condition_raw)
        
        # Determine risk level
        risk_level = determine_risk_level(condition, confidence)
        
        # Identify contributing factors
        contributing_factors = []
        if symptoms:
            contributing_factors.extend([s['name'] for s in symptoms[:5]])
        if blood_markers:
            abnormal_markers = [
                m['name'] for m in blood_markers
                if m.get('status') and m['status'].lower() != 'normal'
            ]
            contributing_factors.extend(abnormal_markers)
        
        # Build result
        result = {
            'condition': condition,
            'condition_raw': condition_raw,
            'confidence': confidence,
            'risk_level': risk_level,
            'model_used': get_model_metadata('general'),
            'contributing_factors': contributing_factors[:7],
            'all_predictions': all_predictions,
            'prediction_raw': int(prediction),
        }
        
        # Add context
        if age or gender:
            result['demographic_context'] = {
                'age': age,
                'gender': gender,
            }
        
        logger.info(f"Prediction complete: {condition} ({confidence:.1f}% confidence)")
        return result
        
    except Exception as e:
        logger.error(f"General thyroid prediction failed: {str(e)}", exc_info=True)
        raise RuntimeError(f"General thyroid prediction failed: {str(e)}")


def get_general_explanation(result: Dict[str, Any]) -> str:
    """
    Generate a human-readable explanation of the prediction.
    """
    condition = result['condition']
    confidence = result['confidence']
    factors = result.get('contributing_factors', [])
    all_preds = result.get('all_predictions', [])
    
    explanation = (
        f"The comprehensive thyroid analysis indicates {condition} "
        f"with {confidence:.1f}% confidence. "
    )
    
    if confidence >= 75:
        explanation += "This is a relatively strong prediction. "
    elif confidence >= 60:
        explanation += "This is a moderate-confidence prediction. "
    else:
        explanation += "This is a low-confidence prediction requiring further evaluation. "
    
    if factors:
        explanation += f"Key factors: {', '.join(factors[:3])}. "
    
    if all_preds and len(all_preds) > 1:
        second_pred = all_preds[1]
        explanation += (
            f"Alternative possibility: {second_pred['condition']} "
            f"({second_pred['probability']:.1f}%). "
        )
    
    return explanation


def predict_from_blood_report(blood_markers: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Specialized prediction function for blood report analysis.
    Uses only blood markers without symptoms.
    """
    return predict_general_thyroid(
        symptoms=None,
        blood_markers=blood_markers,
        age=None,
        gender=None
    )

# Made with Bob
