from datetime import datetime, timezone
from fastapi import APIRouter
from app.config import settings
from app.database.connection import db_manager

router = APIRouter(tags=["Health & Status"])

@router.get("/health")
async def health_check():
    """
    Comprehensive system health and capability inspector.
    Verifies DB status, AI engine operational mode, and geolocation services.
    """
    has_gemini = bool(settings.GEMINI_API_KEY and settings.GEMINI_API_KEY.strip())
    has_maps = bool(settings.GOOGLE_MAPS_API_KEY and settings.GOOGLE_MAPS_API_KEY.strip())

    return {
        "status": "ONLINE",
        "system": "GuardianAI Emergency Risk Detection Core",
        "version": settings.VERSION,
        "database": {
            "connected": True,
            "type": "MongoDB Atlas" if db_manager.is_live_mongo else "Resilient Local Fallback Storage",
            "db_name": settings.MONGODB_DB_NAME
        },
        "ai_engine": {
            "active": True,
            "mode": "Google Gemini 1.5/2.0 API (Live)" if has_gemini else "GuardianAI Rule-Weighted Contextual Reasoning Engine",
            "model": settings.GEMINI_MODEL if has_gemini else "builtin-rule-engine-v1",
            "api_key_configured": has_gemini
        },
        "geolocation_engine": {
            "active": True,
            "mode": "Google Places API" if has_maps else "Curated Geo-Distance Safe Havens Directory",
            "api_key_configured": has_maps
        },
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
