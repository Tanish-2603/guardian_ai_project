import logging
from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, HTTPException, status, Query
from app.schemas.risk import AssessmentRecord, AssessmentListResponse, RiskLevel
from app.database.connection import db_manager

router = APIRouter(prefix="/history", tags=["Situation History"])
logger = logging.getLogger("guardian_ai.routes.history")

def utc_now():
    return datetime.now(timezone.utc)

@router.get("", response_model=AssessmentListResponse)
async def get_assessment_history(
    risk_level: Optional[str] = Query(default=None, description="Filter by risk level: LOW, MEDIUM, HIGH, CRITICAL or ALL"),
    user_id: str = Query(default="demo_user"),
    limit: int = Query(default=50, ge=1, le=200)
):
    history_col = db_manager.get_collection("assessments")
    
    query = {"user_id": user_id}
    if risk_level and risk_level.upper() != "ALL":
        query["risk_level"] = risk_level.upper()

    cursor = history_col.find(query).sort("created_at", -1).limit(limit)
    records = await cursor.to_list(limit)

    formatted = []
    for r in records:
        rec_id = str(r.get("_id") or r.get("id"))
        created = r.get("created_at")
        if isinstance(created, str):
            try:
                created_dt = datetime.fromisoformat(created)
            except Exception:
                created_dt = utc_now()
        elif isinstance(created, datetime):
            created_dt = created
        else:
            created_dt = utc_now()

        level_str = r.get("risk_level", "LOW")
        try:
            level_enum = RiskLevel(level_str)
        except Exception:
            level_enum = RiskLevel.LOW

        formatted.append(AssessmentRecord(
            id=rec_id,
            user_id=r.get("user_id", user_id),
            situation=r.get("situation", ""),
            risk_score=r.get("risk_score", 0),
            risk_level=level_enum,
            summary=r.get("summary", ""),
            risk_factors=r.get("risk_factors", []),
            recommended_actions=r.get("recommended_actions", []),
            notify_trusted_contact=bool(r.get("notify_trusted_contact", False)),
            confidence=float(r.get("confidence", 0.9)),
            engine_used=r.get("engine_used", "gemini"),
            location=r.get("location"),
            created_at=created_dt
        ))

    return AssessmentListResponse(total=len(formatted), items=formatted)

@router.get("/{assessment_id}", response_model=AssessmentRecord)
async def get_assessment_detail(assessment_id: str, user_id: str = Query(default="demo_user")):
    history_col = db_manager.get_collection("assessments")
    record = await history_col.find_one({"_id": assessment_id})
    if not record:
        record = await history_col.find_one({"id": assessment_id})

    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assessment not found")

    created = record.get("created_at")
    if isinstance(created, str):
        try:
            created_dt = datetime.fromisoformat(created)
        except Exception:
            created_dt = utc_now()
    elif isinstance(created, datetime):
        created_dt = created
    else:
        created_dt = utc_now()

    return AssessmentRecord(
        id=str(record.get("_id") or record.get("id")),
        user_id=record.get("user_id", user_id),
        situation=record.get("situation", ""),
        risk_score=record.get("risk_score", 0),
        risk_level=RiskLevel(record.get("risk_level", "LOW")),
        summary=record.get("summary", ""),
        risk_factors=record.get("risk_factors", []),
        recommended_actions=record.get("recommended_actions", []),
        notify_trusted_contact=bool(record.get("notify_trusted_contact", False)),
        confidence=float(record.get("confidence", 0.9)),
        engine_used=record.get("engine_used", "gemini"),
        location=record.get("location"),
        created_at=created_dt
    )

@router.delete("/{assessment_id}", status_code=status.HTTP_200_OK)
async def delete_assessment(assessment_id: str):
    history_col = db_manager.get_collection("assessments")
    res = await history_col.delete_one({"_id": assessment_id})
    if res.deleted_count == 0:
        res = await history_col.delete_one({"id": assessment_id})
    return {"message": "Assessment deleted successfully", "id": assessment_id}
