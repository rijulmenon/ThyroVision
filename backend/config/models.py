"""
Centralized AI model configuration for ThyroVision.
Single source of truth for all model names and settings.
"""

# Groq AI Models
# Updated to use currently supported models (as of 2024)
GROQ_TEXT_MODEL = "llama-3.3-70b-versatile"
GROQ_VISION_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct"  # Current supported vision model

# Model descriptions for logging
MODEL_INFO = {
    "text": {
        "name": GROQ_TEXT_MODEL,
        "description": "Llama 3.3 70B - Fast and capable text model",
        "use_case": "Symptom analysis, blood marker interpretation, explanations"
    },
    "vision": {
        "name": GROQ_VISION_MODEL,
        "description": "Llama 3.2 11B Vision - Image and OCR processing",
        "use_case": "Blood report extraction, document analysis"
    }
}

# ML Model Settings
ML_MODEL_SETTINGS = {
    "hypothyroid": {
        "path": "models/thyroid_model.pkl",
        "type": "binary_classifier",
        "expected_features": 14,
        "accuracy": 0.97
    },
    "general": {
        "path": "models/thyroid_lightgbm.pkl",
        "type": "multi_class_classifier",
        "expected_features": 28,  # Updated based on actual training
        "accuracy": 0.70
    }
}

# Confidence thresholds
CONFIDENCE_THRESHOLDS = {
    "high": 85,
    "moderate": 70,
    "low": 50
}

# Risk level mapping
RISK_LEVELS = ["Normal", "Mild", "Moderate", "Severe", "Urgent"]

def get_model_info():
    """Return formatted model information for logging."""
    return {
        "groq_text_model": GROQ_TEXT_MODEL,
        "groq_vision_model": GROQ_VISION_MODEL,
        "ml_models": ML_MODEL_SETTINGS
    }

# Made with Bob
