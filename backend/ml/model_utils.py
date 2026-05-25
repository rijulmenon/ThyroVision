"""
Utility functions for loading and managing ML models.
"""
import os
import joblib
from pathlib import Path
from typing import Tuple, Optional
import numpy as np

# Model paths
MODELS_DIR = Path(__file__).parent.parent / "models"
HYPOTHYROID_MODEL_PATH = MODELS_DIR / "thyroid_model.pkl"
GENERAL_THYROID_MODEL_PATH = MODELS_DIR / "thyroid_lightgbm.pkl"
LABEL_ENCODER_PATH = MODELS_DIR / "label_encoder.pkl"

# Cache for loaded models
_model_cache = {}


def load_model(model_path: Path, cache_key: str):
    """Load a model with caching to avoid repeated disk reads."""
    if cache_key not in _model_cache:
        if not model_path.exists():
            raise FileNotFoundError(f"Model file not found: {model_path}")
        _model_cache[cache_key] = joblib.load(model_path)
    return _model_cache[cache_key]


def get_hypothyroid_model():
    """Load the hypothyroid binary classification model."""
    return load_model(HYPOTHYROID_MODEL_PATH, "hypothyroid")


def get_general_thyroid_model():
    """Load the general multi-class thyroid model."""
    return load_model(GENERAL_THYROID_MODEL_PATH, "general_thyroid")


def get_label_encoder():
    """Load the label encoder for multi-class predictions."""
    return load_model(LABEL_ENCODER_PATH, "label_encoder")


def calculate_confidence(probabilities: np.ndarray) -> float:
    """
    Calculate confidence score from prediction probabilities.
    Returns a value between 0 and 100.
    """
    if probabilities is None or len(probabilities) == 0:
        return 50.0
    
    max_prob = float(np.max(probabilities))
    # Convert to percentage and ensure it's in valid range
    confidence = min(max(max_prob * 100, 0), 100)
    return round(confidence, 2)


def map_condition_to_standard(condition: str) -> str:
    """
    Map various condition labels to standard format.
    """
    condition_lower = condition.lower().strip()
    
    # Mapping dictionary
    mapping = {
        'negative': 'normal',
        'compensated hypothyroid': 'hypothyroidism',
        'primary hypothyroid': 'hypothyroidism',
        'secondary hypothyroid': 'hypothyroidism',
        'increased binding protein': 'hyperthyroidism',
        'decreased binding protein': 'hypothyroidism',
        'concurrent non-thyroidal illness': 'unclear',
    }
    
    # Check for direct matches
    if condition_lower in mapping:
        return mapping[condition_lower]
    
    # Check for partial matches
    if 'hypothyroid' in condition_lower or 'hypo' in condition_lower:
        return 'hypothyroidism'
    if 'hyperthyroid' in condition_lower or 'hyper' in condition_lower:
        return 'hyperthyroidism'
    if 'autoimmune' in condition_lower or 'hashimoto' in condition_lower or 'graves' in condition_lower:
        return 'autoimmune'
    if 'normal' in condition_lower or 'negative' in condition_lower:
        return 'normal'
    
    return 'unclear'


def determine_risk_level(condition: str, confidence: float) -> str:
    """
    Determine risk level based on condition and confidence.
    Returns: Normal, Mild, Moderate, Severe, or Urgent
    """
    condition_lower = condition.lower()
    
    # Normal condition
    if condition_lower in ['normal', 'negative']:
        return "Normal"
    
    # Unclear/inconclusive
    if condition_lower == 'unclear' or confidence < 50:
        return "Mild"
    
    # Hypothyroidism risk levels
    if 'hypothyroid' in condition_lower:
        if confidence >= 90:
            return "Severe"
        elif confidence >= 75:
            return "Moderate"
        else:
            return "Mild"
    
    # Hyperthyroidism risk levels (generally more urgent)
    if 'hyperthyroid' in condition_lower:
        if confidence >= 85:
            return "Urgent"
        elif confidence >= 70:
            return "Severe"
        else:
            return "Moderate"
    
    # Autoimmune conditions
    if 'autoimmune' in condition_lower:
        if confidence >= 80:
            return "Severe"
        elif confidence >= 65:
            return "Moderate"
        else:
            return "Mild"
    
    # Default
    return "Moderate"


def get_model_metadata(model_type: str) -> dict:
    """
    Return metadata about the model being used.
    """
    if model_type == "hypothyroid":
        return {
            "model_name": "Hypothyroid Binary Classifier",
            "model_type": "hypothyroid",
            "accuracy": 0.97,
            "description": "Specialized binary classification for hypothyroid detection",
            "dataset": "hypothyroid.data",
            "best_for": "Focused hypothyroid screening"
        }
    elif model_type == "general":
        return {
            "model_name": "General Thyroid Multi-Class Classifier",
            "model_type": "general_thyroid",
            "accuracy": 0.70,
            "description": "Broad multi-class thyroid condition classification",
            "dataset": "thyroid0387.data",
            "best_for": "Comprehensive thyroid screening"
        }
    else:
        return {
            "model_name": "Unknown",
            "model_type": "unknown",
            "accuracy": 0.0,
            "description": "Unknown model",
            "dataset": "unknown",
            "best_for": "unknown"
        }

# Made with Bob
