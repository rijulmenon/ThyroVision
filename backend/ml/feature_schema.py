"""
Feature schema definition for ML models.
SINGLE SOURCE OF TRUTH for feature ordering and validation.
"""
import numpy as np
import pandas as pd
from typing import List, Dict, Any, Optional
import logging

logger = logging.getLogger(__name__)

# ============================================================================
# HYPOTHYROID MODEL FEATURES (14 features)
# ============================================================================
HYPOTHYROID_FEATURES = [
    'fatigue',
    'weight_gain',
    'cold_intolerance',
    'dry_skin',
    'hair_loss',
    'constipation',
    'depression',
    'muscle_weakness',
    'slow_heart_rate',
    'memory_problems',
    'joint_pain',
    'hoarse_voice',
    'puffy_face',
    'heavy_periods',
]

# ============================================================================
# GENERAL THYROID MODEL FEATURES (28 features)
# Based on actual training data from thyroid0387.data
# ============================================================================
GENERAL_THYROID_FEATURES = [
    # Demographic features (2)
    'age',
    'sex',
    
    # TSH and thyroid hormones (5)
    'TSH',
    'T3',
    'T4',
    'T4U',
    'FTI',
    
    # Clinical indicators (6)
    'on_thyroxine',
    'query_on_thyroxine',
    'on_antithyroid_medication',
    'sick',
    'pregnant',
    'thyroid_surgery',
    
    # Iodine treatment (2)
    'I131_treatment',
    'query_hypothyroid',
    
    # Hyperthyroid indicators (2)
    'query_hyperthyroid',
    'lithium',
    
    # Goiter and tumor (2)
    'goitre',
    'tumor',
    
    # Additional thyroid markers (4)
    'hypopituitary',
    'psych',
    'TSH_measured',
    'T3_measured',
    
    # More measurements (3)
    'T4_measured',
    'T4U_measured',
    'FTI_measured',
]

# ============================================================================
# FEATURE VALIDATION AND ALIGNMENT
# ============================================================================

def validate_features(X: pd.DataFrame, expected_features: List[str], model_name: str) -> pd.DataFrame:
    """
    Validate and align features to match expected schema.
    
    Args:
        X: Input DataFrame
        expected_features: List of expected feature names in order
        model_name: Name of model for logging
    
    Returns:
        Aligned DataFrame with correct features
    """
    logger.info(f"[{model_name}] Validating features...")
    logger.info(f"[{model_name}] Expected features: {len(expected_features)}")
    logger.info(f"[{model_name}] Received features: {len(X.columns)}")
    
    # Check for missing features
    missing = set(expected_features) - set(X.columns)
    if missing:
        logger.warning(f"[{model_name}] Missing features: {missing}")
        logger.info(f"[{model_name}] Adding missing features with default value 0")
    
    # Check for extra features
    extra = set(X.columns) - set(expected_features)
    if extra:
        logger.warning(f"[{model_name}] Extra features (will be removed): {extra}")
    
    # Reindex to match expected features exactly
    X_aligned = X.reindex(columns=expected_features, fill_value=0)
    
    logger.info(f"[{model_name}] Feature alignment complete: {X_aligned.shape}")
    logger.info(f"[{model_name}] Final feature order: {list(X_aligned.columns)}")
    
    return X_aligned


def prepare_hypothyroid_features(
    symptoms: List[Dict[str, str]],
    age: Optional[int] = None,
    gender: Optional[str] = None
) -> pd.DataFrame:
    """
    Prepare features for hypothyroid model.
    
    Args:
        symptoms: List of symptom dictionaries
        age: Patient age (not used in this model)
        gender: Patient gender (not used in this model)
    
    Returns:
        DataFrame with 14 features in correct order
    """
    # Initialize feature vector
    features = {feat: 0.0 for feat in HYPOTHYROID_FEATURES}
    
    # Severity mapping
    severity_map = {'mild': 0.33, 'moderate': 0.66, 'severe': 1.0}
    
    # Fill in symptom values
    for symptom in symptoms:
        symptom_name = symptom['name'].lower().replace(' ', '_').replace('/', '_')
        severity = symptom.get('severity', 'moderate')
        
        # Map common variations
        symptom_mapping = {
            'fatigue_low_energy': 'fatigue',
            'unexplained_weight_gain': 'weight_gain',
            'hair_fall_thinning': 'hair_loss',
            'dry_skin_brittle_nails': 'dry_skin',
            'brain_fog_memory_issues': 'memory_problems',
            'muscle_weakness_cramps': 'muscle_weakness',
        }
        
        symptom_name = symptom_mapping.get(symptom_name, symptom_name)
        
        if symptom_name in features:
            features[symptom_name] = severity_map.get(severity, 0.66)
    
    # Create DataFrame
    X = pd.DataFrame([features])
    
    # Validate and align
    X_aligned = validate_features(X, HYPOTHYROID_FEATURES, "Hypothyroid Model")
    
    return X_aligned


def prepare_general_thyroid_features(
    symptoms: Optional[List[Dict[str, str]]] = None,
    blood_markers: Optional[List[Dict[str, Any]]] = None,
    age: Optional[int] = None,
    gender: Optional[str] = None
) -> pd.DataFrame:
    """
    Prepare features for general thyroid model.
    
    Args:
        symptoms: List of symptom dictionaries (optional)
        blood_markers: List of blood marker dictionaries (optional)
        age: Patient age (optional)
        gender: Patient gender (optional)
    
    Returns:
        DataFrame with 28 features in correct order
    """
    # Initialize all features to 0
    features = {feat: 0.0 for feat in GENERAL_THYROID_FEATURES}
    
    # Add demographic info
    if age:
        features['age'] = min(age / 100.0, 1.0)  # Normalize
    if gender:
        features['sex'] = 1.0 if gender.lower() in ['female', 'f'] else 0.0
    
    # Add blood markers if available
    if blood_markers:
        marker_mapping = {
            'TSH': 'TSH',
            'T3': 'T3',
            'T4': 'T4',
            'T4U': 'T4U',
            'FTI': 'FTI',
        }
        
        for marker in blood_markers:
            marker_name = marker.get('name', '')
            value = marker.get('value')
            
            if marker_name in marker_mapping and value is not None:
                feature_name = marker_mapping[marker_name]
                # Normalize values (simplified)
                if 'TSH' in marker_name:
                    features[feature_name] = min(float(value) / 10.0, 1.0)
                elif 'T3' in marker_name or 'T4' in marker_name:
                    features[feature_name] = min(float(value) / 200.0, 1.0)
                else:
                    features[feature_name] = min(float(value) / 100.0, 1.0)
                
                # Mark as measured
                measured_key = f"{feature_name}_measured"
                if measured_key in features:
                    features[measured_key] = 1.0
    
    # Add symptom-derived features if available
    if symptoms:
        severity_map = {'mild': 0.33, 'moderate': 0.66, 'severe': 1.0}
        
        for symptom in symptoms:
            symptom_name = symptom['name'].lower()
            severity = symptom.get('severity', 'moderate')
            severity_value = severity_map.get(severity, 0.66)
            
            # Map symptoms to clinical indicators
            if 'goiter' in symptom_name or 'neck_swelling' in symptom_name:
                features['goitre'] = severity_value
            if 'anxiety' in symptom_name or 'nervous' in symptom_name:
                features['psych'] = severity_value
    
    # Create DataFrame
    X = pd.DataFrame([features])
    
    # Validate and align
    X_aligned = validate_features(X, GENERAL_THYROID_FEATURES, "General Thyroid Model")
    
    return X_aligned


def get_feature_info(model_type: str) -> Dict[str, Any]:
    """
    Get feature information for a specific model.
    
    Args:
        model_type: 'hypothyroid' or 'general'
    
    Returns:
        Dictionary with feature information
    """
    if model_type == 'hypothyroid':
        return {
            'features': HYPOTHYROID_FEATURES,
            'count': len(HYPOTHYROID_FEATURES),
            'description': 'Hypothyroid-specific symptom features'
        }
    elif model_type == 'general':
        return {
            'features': GENERAL_THYROID_FEATURES,
            'count': len(GENERAL_THYROID_FEATURES),
            'description': 'General thyroid clinical and lab features'
        }
    else:
        raise ValueError(f"Unknown model type: {model_type}")


# Startup diagnostics
def print_feature_schema():
    """Print feature schema for debugging."""
    print("\n" + "="*80)
    print("THYROVISION FEATURE SCHEMA")
    print("="*80)
    print(f"\nHypothyroid Model Features ({len(HYPOTHYROID_FEATURES)}):")
    for i, feat in enumerate(HYPOTHYROID_FEATURES, 1):
        print(f"  {i:2d}. {feat}")
    
    print(f"\nGeneral Thyroid Model Features ({len(GENERAL_THYROID_FEATURES)}):")
    for i, feat in enumerate(GENERAL_THYROID_FEATURES, 1):
        print(f"  {i:2d}. {feat}")
    print("="*80 + "\n")

# Made with Bob
