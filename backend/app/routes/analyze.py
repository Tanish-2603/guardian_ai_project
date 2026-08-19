import uuid
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status
from app.schemas.risk import AnalyzeRequest, RiskAssessmentResult, AssessmentRecord
from app.services.ai_service import AIService
from app.database.connection import db_manager

router = APIRouter(prefix="/analyze", tags=["Emergency Risk Analysis"])
logger = logging.getLogger("guardian_ai.routes.analyze")

def utc_now():
    return datetime.now(timezone.utc)

@router.post("", response_model=RiskAssessmentResult, status_code=status.HTTP_200_OK)
async def analyze_emergency_situation(request: AnalyzeRequest):
    """
    Analyzes a user's natural language description of an emergency or unsafe situation.
    Calculates calibrated risk score (0-100), risk level (LOW/MEDIUM/HIGH/CRITICAL),
    detected risk indicators, and practical de-escalating safety next steps.
    Saves the assessment to the database history.
    """
    if not request.situation or len(request.situation.strip()) < 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide a valid description of your situation."
        )

    try:
        # 1. Run AI Risk Engine
        assessment_result = await AIService.analyze_situation(request.situation)

        # 2. Persist assessment to Database
        record_id = str(uuid.uuid4())
        record_doc = {
            "_id": record_id,
            "id": record_id,
            "user_id": request.user_id or "demo_user",
            "situation": request.situation.strip(),
            "risk_score": assessment_result.risk_score,
            "risk_level": assessment_result.risk_level.value if hasattr(assessment_result.risk_level, 'value') else str(assessment_result.risk_level),
            "summary": assessment_result.summary,
            "risk_factors": assessment_result.risk_factors,
            "recommended_actions": assessment_result.recommended_actions,
            "notify_trusted_contact": assessment_result.notify_trusted_contact,
            "confidence": assessment_result.confidence,
            "engine_used": assessment_result.engine_used,
            "location": request.location.dict() if request.location else None,
            "created_at": utc_now().isoformat()
        }

        history_col = db_manager.get_collection("assessments")
        await history_col.insert_one(record_doc)

        logger.info(f"Situation analyzed: Score={assessment_result.risk_score}, Level={assessment_result.risk_level}")
        return assessment_result

    except Exception as e:
        logger.error(f"Error during situation analysis: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while assessing the situation: {str(e)}"
        )
