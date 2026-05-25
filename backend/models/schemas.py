from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum


class SeverityLevel(str, Enum):
    mild = "mild"
    moderate = "moderate"
    severe = "severe"


class SymptomEntry(BaseModel):
    name: str
    severity: SeverityLevel


class SymptomRequest(BaseModel):
    user_id: str = Field(default="anonymous")
    symptoms: List[SymptomEntry]
    age: Optional[int] = None
    gender: Optional[str] = None
    additional_notes: Optional[str] = None


class RiskLevel(str, Enum):
    normal = "Normal"
    mild = "Mild"
    moderate = "Moderate"
    severe = "Severe"
    urgent = "Urgent"


class AnalysisResult(BaseModel):
    condition: str
    risk_level: RiskLevel
    confidence: float
    explanation: str
    contributing_factors: List[str]
    recommendations: List[str]
    disclaimer: str = (
        "ThyroSense is an AI-assisted early screening tool. "
        "It is not a replacement for professional medical advice, diagnosis, or treatment."
    )


class BloodMarker(BaseModel):
    name: str
    value: Optional[float] = None
    unit: Optional[str] = None
    status: Optional[str] = None  # normal / low / high
    reference_range: Optional[str] = None
    explanation: Optional[str] = None


class BloodReportResult(BaseModel):
    user_id: str = "anonymous"
    markers: List[BloodMarker]
    overall_assessment: str
    risk_level: RiskLevel
    confidence: float
    recommendations: List[str]
    disclaimer: str = (
        "ThyroSense is an AI-assisted early screening tool. "
        "It is not a replacement for professional medical advice, diagnosis, or treatment."
    )


class HistoryEntry(BaseModel):
    id: str
    user_id: str
    analysis_type: str  # "symptoms" | "blood_report"
    timestamp: datetime
    risk_level: RiskLevel
    condition: str
    confidence: float
    result: Dict[str, Any]


class PDFRequest(BaseModel):
    user_id: str = "anonymous"
    analysis_type: str
    patient_name: Optional[str] = "Anonymous Patient"
    result: Dict[str, Any]
    inputs: Dict[str, Any]
