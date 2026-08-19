from enum import Enum
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime, timezone

def utc_now():
    return datetime.now(timezone.utc)

class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class LocationInfo(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    accuracy: Optional[float] = None
    address: Optional[str] = None

class AnalyzeRequest(BaseModel):
    situation: str = Field(..., min_length=3, max_length=2000, description="Natural language description of the potentially unsafe situation")
    location: Optional[LocationInfo] = None
    user_id: Optional[str] = Field(default="demo_user", description="User identifier")

class RiskAssessmentResult(BaseModel):
    risk_score: int = Field(..., ge=0, le=100, description="Estimated safety risk score between 0 and 100")
    risk_level: RiskLevel = Field(..., description="Risk category: LOW, MEDIUM, HIGH, CRITICAL")
    summary: str = Field(..., description="Clear, calm situational assessment explanation")
    risk_factors: List[str] = Field(..., min_length=1, description="Contextual indicators contributing to safety risk")
    recommended_actions: List[str] = Field(..., min_length=1, description="Practical, de-escalating safety-oriented immediate next steps")
    notify_trusted_contact: bool = Field(default=False, description="Flag indicating if trusted contact notification is recommended")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Model confidence in risk evaluation")
    engine_used: Optional[str] = Field(default="gemini", description="AI reasoning engine used")

class AssessmentRecord(BaseModel):
    id: str = Field(..., description="Unique assessment record ID")
    user_id: str
    situation: str
    risk_score: int
    risk_level: RiskLevel
    summary: str
    risk_factors: List[str]
    recommended_actions: List[str]
    notify_trusted_contact: bool
    confidence: float
    engine_used: str
    location: Optional[LocationInfo] = None
    created_at: datetime = Field(default_factory=utc_now)

class AssessmentListResponse(BaseModel):
    total: int
    items: List[AssessmentRecord]
