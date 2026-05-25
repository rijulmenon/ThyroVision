import os
import json
import re
import logging
from typing import List, Dict, Any, Optional
from groq import Groq
from config.models import GROQ_TEXT_MODEL, GROQ_VISION_MODEL

logger = logging.getLogger(__name__)

# Lazy client — initialized on first use so the module loads without a key set
_client: Groq | None = None

def _get_client() -> Groq:
    global _client
    if _client is None:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise RuntimeError("GROQ_API_KEY environment variable is not set.")
        _client = Groq(api_key=api_key)
        logger.info(f"Groq client initialized with models: Text={GROQ_TEXT_MODEL}, Vision={GROQ_VISION_MODEL}")
    return _client

# Use centralized model configuration
TEXT_MODEL = GROQ_TEXT_MODEL
VISION_MODEL = GROQ_VISION_MODEL

SYSTEM_PROMPT_SYMPTOMS = """You are a thyroid health screening assistant. Analyze the provided symptoms and return ONLY a valid JSON object (no markdown, no extra text) with these exact keys:
- condition: one of "hypothyroidism", "hyperthyroidism", "autoimmune", "normal", "unclear"
- risk_level: one of "Normal", "Mild", "Moderate", "Severe", "Urgent"
- confidence: integer 0-100
- explanation: 2-3 sentences of plain English reasoning
- contributing_factors: array of strings listing which symptoms drove the prediction
- recommendations: array of 3-5 actionable next steps
- disclaimer: always set to "This is an AI-assisted screening tool and not a substitute for professional medical diagnosis."

Be conservative — when in doubt, recommend professional consultation."""

SYSTEM_PROMPT_BLOOD = """You are a thyroid health screening assistant specializing in blood test interpretation.
Given thyroid biomarker values, return ONLY a valid JSON object (no markdown, no extra text) with these exact keys:
- markers: array of objects, each with: name, value, unit, status ("normal"/"low"/"high"/"critical"), reference_range, explanation (1 sentence plain English)
- overall_assessment: 2-3 sentence plain English summary
- risk_level: one of "Normal", "Mild", "Moderate", "Severe", "Urgent"
- confidence: integer 0-100
- condition: one of "hypothyroidism", "hyperthyroidism", "autoimmune", "normal", "unclear"
- recommendations: array of 3-5 actionable next steps
- disclaimer: always set to "This is an AI-assisted screening tool and not a substitute for professional medical diagnosis."

Reference ranges: TSH 0.4-4.0 mIU/L, T3 80-200 ng/dL, T4 5.0-12.0 µg/dL, Free T3 2.3-4.2 pg/mL, Free T4 0.8-1.8 ng/dL, Anti-TPO <35 IU/mL, Anti-TG <115 IU/mL"""

SYSTEM_PROMPT_OCR = """You are a medical document parser. Extract thyroid biomarker values from the provided text or image of a blood report.
Return ONLY a valid JSON object (no markdown) with a "markers" array. Each marker object must have:
- name: biomarker name (TSH, T3, T4, Free T3, Free T4, Anti-TPO, Anti-TG)
- value: numeric value as float (null if not found)
- unit: unit string (null if not found)
- raw_text: the original text snippet where this was found

Only include markers that are actually present in the report. If a marker is not found, omit it."""


def _extract_json(text: str) -> Dict[str, Any]:
    """Robustly extract JSON from the model's response."""
    text = text.strip()
    # Try direct parse first
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    # Strip markdown code fences
    match = re.search(r"```(?:json)?\s*([\s\S]+?)\s*```", text)
    if match:
        try:
            return json.loads(match.group(1))
        except json.JSONDecodeError:
            pass
    # Find first { ... } block
    match = re.search(r"\{[\s\S]+\}", text)
    if match:
        try:
            return json.loads(match.group(0))
        except json.JSONDecodeError:
            pass
    raise ValueError(f"Could not extract JSON from response: {text[:200]}")


async def analyze_symptoms(
    symptoms: List[Dict[str, str]],
    age: Optional[int] = None,
    gender: Optional[str] = None,
    notes: Optional[str] = None,
) -> Dict[str, Any]:
    symptom_text = "\n".join(
        [f"- {s['name']}: {s['severity']} severity" for s in symptoms]
    )
    user_context = ""
    if age:
        user_context += f"Age: {age}\n"
    if gender:
        user_context += f"Gender: {gender}\n"
    if notes:
        user_context += f"Additional notes: {notes}\n"

    prompt = f"""Patient Information:
{user_context}
Reported Symptoms:
{symptom_text}

Analyze these symptoms for thyroid disorder risk and return the JSON response."""

    response = _get_client().chat.completions.create(
        model=TEXT_MODEL,
        max_tokens=1024,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT_SYMPTOMS},
            {"role": "user", "content": prompt},
        ],
    )

    content = response.choices[0].message.content
    if content is None:
        raise ValueError("Received empty response from AI model")
    return _extract_json(content)


async def analyze_blood_markers(markers: List[Dict[str, Any]]) -> Dict[str, Any]:
    marker_text = "\n".join(
        [f"- {m['name']}: {m.get('value', 'N/A')} {m.get('unit', '')}" for m in markers]
    )

    prompt = f"""Blood Test Results:
{marker_text}

Analyze these thyroid biomarker values and return the JSON response."""

    response = _get_client().chat.completions.create(
        model=TEXT_MODEL,
        max_tokens=1500,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT_BLOOD},
            {"role": "user", "content": prompt},
        ],
    )

    content = response.choices[0].message.content
    if content is None:
        raise ValueError("Received empty response from AI model")
    return _extract_json(content)


async def extract_markers_from_image(image_base64: str, media_type: str = "image/jpeg") -> Dict[str, Any]:
    """Use Llama 4 Scout Vision to extract biomarkers from a blood report image."""
    try:
        logger.info(f"Attempting OCR with vision model: {VISION_MODEL}")

        # Llama 4 Scout base64 limit is 4MB — check and warn
        size_bytes = len(image_base64) * 3 // 4
        if size_bytes > 4 * 1024 * 1024:
            logger.warning(f"Image is {size_bytes // 1024}KB — may exceed 4MB base64 limit")

        response = _get_client().chat.completions.create(
            model=VISION_MODEL,
            max_tokens=1024,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": (
                                SYSTEM_PROMPT_OCR + "\n\n"
                                "Extract all thyroid biomarker values from this blood report image."
                            ),
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:{media_type};base64,{image_base64}",
                            },
                        },
                    ],
                },
            ],
        )

        content = response.choices[0].message.content
        if content is None:
            raise ValueError("Received empty response from vision model")

        logger.info("Vision OCR successful")
        return _extract_json(content)

    except Exception as e:
        logger.error(f"Vision model error: {str(e)}")
        return {
            "success": False,
            "error": "Vision model unavailable",
            "details": str(e),
            "markers": [],
        }


async def extract_markers_from_text(text: str) -> Dict[str, Any]:
    """Extract biomarkers from OCR text using Llama."""
    response = _get_client().chat.completions.create(
        model=TEXT_MODEL,
        max_tokens=1024,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT_OCR},
            {
                "role": "user",
                "content": f"Extract thyroid biomarker values from this blood report text:\n\n{text}",
            },
        ],
    )

    content = response.choices[0].message.content
    if content is None:
        raise ValueError("Received empty response from AI model")
    return _extract_json(content)


async def analyze_symptoms_with_ml(
    symptoms: List[Dict[str, str]],
    age: Optional[int] = None,
    gender: Optional[str] = None,
    notes: Optional[str] = None,
    ml_prediction: Optional[Dict[str, Any]] = None,
    ml_explanation: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Enhanced symptom analysis that incorporates ML predictions.
    Groq AI provides natural language explanation and recommendations.
    """
    symptom_text = "\n".join(
        [f"- {s['name']}: {s['severity']} severity" for s in symptoms]
    )
    user_context = ""
    if age:
        user_context += f"Age: {age}\n"
    if gender:
        user_context += f"Gender: {gender}\n"
    if notes:
        user_context += f"Additional notes: {notes}\n"
    
    # Include ML prediction context
    ml_context = ""
    if ml_prediction:
        ml_context = f"""
Machine Learning Analysis:
- Predicted Condition: {ml_prediction.get('condition', 'unknown')}
- Confidence: {ml_prediction.get('confidence', 0):.1f}%
- Model Used: {ml_prediction.get('model_used', {}).get('model_name', 'unknown')}
- Model Accuracy: {ml_prediction.get('model_used', {}).get('accuracy', 0) * 100:.1f}%
- ML Explanation: {ml_explanation}
"""

    prompt = f"""Patient Information:
{user_context}
Reported Symptoms:
{symptom_text}

{ml_context}

Based on the ML prediction and symptoms, provide a comprehensive thyroid health assessment.
Explain the condition in simple terms, provide actionable recommendations, and indicate when to seek medical attention.
Return the JSON response with enhanced explanations."""

    response = _get_client().chat.completions.create(
        model=TEXT_MODEL,
        max_tokens=1500,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT_SYMPTOMS},
            {"role": "user", "content": prompt},
        ],
    )

    content = response.choices[0].message.content
    if content is None:
        raise ValueError("Received empty response from AI model")
    return _extract_json(content)


async def analyze_blood_markers_with_ml(
    markers: List[Dict[str, Any]],
    ml_prediction: Optional[Dict[str, Any]] = None,
    ml_explanation: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Enhanced blood marker analysis that incorporates ML predictions.
    """
    marker_text = "\n".join(
        [f"- {m['name']}: {m.get('value', 'N/A')} {m.get('unit', '')}" for m in markers]
    )
    
    # Include ML prediction context
    ml_context = ""
    if ml_prediction:
        ml_context = f"""
Machine Learning Analysis:
- Predicted Condition: {ml_prediction.get('condition', 'unknown')}
- Confidence: {ml_prediction.get('confidence', 0):.1f}%
- Model Used: {ml_prediction.get('model_used', {}).get('model_name', 'unknown')}
- ML Explanation: {ml_explanation}
"""

    prompt = f"""Blood Test Results:
{marker_text}

{ml_context}

Based on the ML prediction and blood markers, provide a comprehensive thyroid health assessment.
Explain each marker's significance, the overall condition, and provide detailed recommendations.
Return the JSON response."""

    response = _get_client().chat.completions.create(
        model=TEXT_MODEL,
        max_tokens=2000,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT_BLOOD},
            {"role": "user", "content": prompt},
        ],
    )

    content = response.choices[0].message.content
    if content is None:
        raise ValueError("Received empty response from AI model")
    return _extract_json(content)
