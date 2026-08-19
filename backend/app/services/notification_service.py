import logging
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from app.schemas.contact import NotificationDispatchResult

logger = logging.getLogger("guardian_ai.notifications")

def utc_now():
    return datetime.now(timezone.utc)

class NotificationService:
    @staticmethod
    async def dispatch_emergency_alert(
        contacts: List[Dict[str, Any]],
        situation_text: Optional[str] = None,
        custom_message: Optional[str] = None,
        risk_score: Optional[int] = None,
        risk_level: Optional[str] = None,
        location: Optional[Dict[str, Any]] = None
    ) -> NotificationDispatchResult:
        recipients_log = []
        loc_str = ""
        if location:
            lat = location.get("latitude")
            lng = location.get("longitude")
            addr = location.get("address")
            if lat and lng:
                loc_str = f" Location: https://maps.google.com/?q={lat},{lng}"
            elif addr:
                loc_str = f" Location: {addr}"

        alert_msg = (
            f"[GuardianAI URGENT ALERT] "
            f"Risk Level: {risk_level or 'ELEVATED'} (Score: {risk_score or 'N/A'}/100). "
            f"{custom_message or 'I may be in an unsafe situation and am sharing my status with you.'} "
            f"{loc_str} (Please check in or monitor my safety.)"
        )

        now_str = utc_now().isoformat()
        for contact in contacts:
            recipients_log.append({
                "id": str(contact.get("_id") or contact.get("id")),
                "name": contact.get("name"),
                "relationship": contact.get("relationship"),
                "phone": contact.get("phone"),
                "email": contact.get("email"),
                "method": contact.get("preferred_method", "SMS"),
                "status": "DELIVERED (SIMULATED)",
                "timestamp": now_str
            })
            logger.info(f"Simulated dispatch to {contact.get('name')} ({contact.get('phone')}): {alert_msg}")

        return NotificationDispatchResult(
            success=True,
            dispatched_count=len(recipients_log),
            mode="SIMULATED (Hackathon Mode)",
            message=alert_msg,
            recipients=recipients_log,
            timestamp=utc_now()
        )
