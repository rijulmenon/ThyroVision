import logging
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from services import groq_service as ai_service, ocr_service, storage_service
from ml import predict_from_blood_report, get_general_explanation

logger = logging.getLogger(__name__)
router = APIRouter()

ALLOWED_TYPES = {
    "application/pdf",
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
}


@router.post("/blood-report")
async def analyze_blood_report(
    file: UploadFile = File(...),
    user_id: str = Form(default="anonymous"),
):
    """Upload a blood report (PDF or image) and get thyroid analysis."""
    logger.info(f"Blood report upload: {file.filename} ({file.content_type})")

    content_type = file.content_type or ""
    if content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {content_type}. Allowed: PDF, JPEG, PNG, WebP",
        )

    file_bytes = await file.read()
    if len(file_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 10 MB.")

    # ── Step 1: Extract text / markers from the file ──────────────────────────
    extracted_markers = []
    extraction_method = "none"

    if content_type == "application/pdf":
        # Strategy A: PDF → image pages → Tesseract text → Llama text model
        try:
            images_b64 = ocr_service.pdf_to_images_base64(file_bytes)
            if not images_b64:
                raise ValueError("No pages extracted from PDF")

            # Decode first page back to bytes for Tesseract
            import base64
            first_page_bytes = base64.b64decode(images_b64[0])
            text = ocr_service.extract_text_with_tesseract(first_page_bytes)

            if text and len(text.strip()) > 20:
                logger.info(f"Tesseract extracted {len(text)} chars from PDF page")
                ocr_result = await ai_service.extract_markers_from_text(text)
                extracted_markers = ocr_result.get("markers", [])
                extraction_method = "pdf→tesseract→llama"
        except Exception as e:
            logger.warning(f"PDF text extraction failed: {e}")

        # Strategy B: PDF → image → Llama Vision (fallback)
        if not extracted_markers:
            try:
                images_b64 = ocr_service.pdf_to_images_base64(file_bytes)
                if images_b64:
                    ocr_result = await ai_service.extract_markers_from_image(
                        images_b64[0], media_type="image/jpeg"
                    )
                    if not ocr_result.get("success") is False:
                        extracted_markers = ocr_result.get("markers", [])
                        extraction_method = "pdf→vision"
            except Exception as e:
                logger.warning(f"PDF vision extraction failed: {e}")

    else:
        # Strategy A: Image → Tesseract text → Llama text model
        try:
            text = ocr_service.extract_text_with_tesseract(file_bytes)
            if text and len(text.strip()) > 20:
                logger.info(f"Tesseract extracted {len(text)} chars from image")
                ocr_result = await ai_service.extract_markers_from_text(text)
                extracted_markers = ocr_result.get("markers", [])
                extraction_method = "image→tesseract→llama"
        except Exception as e:
            logger.warning(f"Image Tesseract extraction failed: {e}")

        # Strategy B: Image → Llama Vision (fallback)
        if not extracted_markers:
            try:
                b64, media_type = ocr_service.image_to_base64(file_bytes, content_type)
                ocr_result = await ai_service.extract_markers_from_image(b64, media_type=media_type)
                if not ocr_result.get("success") is False:
                    extracted_markers = ocr_result.get("markers", [])
                    extraction_method = "image→vision"
            except Exception as e:
                logger.warning(f"Image vision extraction failed: {e}")

    logger.info(f"Extraction method: {extraction_method}, markers found: {len(extracted_markers)}")

    if not extracted_markers:
        raise HTTPException(
            status_code=422,
            detail=(
                "No thyroid biomarkers (TSH, T3, T4, Free T3, Free T4, Anti-TPO, Anti-TG) "
                "were detected in the uploaded file. Please ensure you are uploading a thyroid "
                "function test report and that the image is clear and well-lit."
            ),
        )

    # ── Step 2: ML prediction ─────────────────────────────────────────────────
    ml_result = None
    ml_explanation = None
    try:
        ml_result = predict_from_blood_report(extracted_markers)
        ml_explanation = get_general_explanation(ml_result)
        logger.info(f"ML prediction: {ml_result['condition']} ({ml_result['confidence']:.1f}%)")
    except Exception as e:
        logger.warning(f"ML prediction skipped: {e}")

    # ── Step 3: AI analysis ───────────────────────────────────────────────────
    try:
        if ml_result:
            analysis = await ai_service.analyze_blood_markers_with_ml(
                extracted_markers,
                ml_prediction=ml_result,
                ml_explanation=ml_explanation,
            )
        else:
            analysis = await ai_service.analyze_blood_markers(extracted_markers)
    except Exception as e:
        logger.error(f"AI analysis failed: {e}", exc_info=True)
        raise HTTPException(status_code=502, detail=f"AI analysis failed: {str(e)}")

    # ── Step 4: Merge & persist ───────────────────────────────────────────────
    result = analysis
    result["extraction_method"] = extraction_method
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

    try:
        entry = storage_service.save_analysis(
            user_id=user_id,
            analysis_type="blood_report",
            result=result,
            inputs={"markers": extracted_markers, "filename": file.filename},
        )
    except Exception as e:
        logger.error(f"Failed to save history: {e}")
        entry = {"id": "unsaved"}

    return {"entry_id": entry["id"], "result": result}
