import uuid
import logging
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, HTTPException, status, Query
from app.schemas.contact import (
    ContactCreate,
    ContactResponse,
    ContactListResponse,
    NotifyContactRequest,
    NotificationDispatchResult
)
from app.database.connection import db_manager
from app.services.notification_service import NotificationService

router = APIRouter(tags=["Emergency Contacts"])
logger = logging.getLogger("guardian_ai.routes.contacts")

def utc_now():
    return datetime.now(timezone.utc)

@router.get("/contacts", response_model=ContactListResponse)
async def list_emergency_contacts(user_id: str = Query(default="demo_user")):
    contacts_col = db_manager.get_collection("contacts")
    cursor = contacts_col.find({"user_id": user_id})
    raw_contacts = await cursor.to_list(100)
    
    formatted = []
    for c in raw_contacts:
        c_id = str(c.get("_id") or c.get("id"))
        created = c.get("created_at")
        if isinstance(created, str):
            try:
                created_dt = datetime.fromisoformat(created)
            except Exception:
                created_dt = utc_now()
        elif isinstance(created, datetime):
            created_dt = created
        else:
            created_dt = utc_now()

        formatted.append(ContactResponse(
            id=c_id,
            user_id=c.get("user_id", user_id),
            name=c.get("name", "Unknown"),
            relationship=c.get("relationship", "Contact"),
            phone=c.get("phone", ""),
            email=c.get("email"),
            preferred_method=c.get("preferred_method", "SMS"),
            is_primary=bool(c.get("is_primary", False)),
            created_at=created_dt
        ))

    # Pre-populate demo contacts if empty
    if not formatted and user_id == "demo_user":
        demo_initial = [
            {"id": str(uuid.uuid4()), "user_id": "demo_user", "name": "Sarah Chen", "relationship": "Roommate", "phone": "+1 (555) 234-5678", "email": "sarah.chen@example.com", "preferred_method": "SMS", "is_primary": True, "created_at": utc_now().isoformat()},
            {"id": str(uuid.uuid4()), "user_id": "demo_user", "name": "David Miller", "relationship": "Brother", "phone": "+1 (555) 890-1234", "email": "david.miller@example.com", "preferred_method": "BOTH", "is_primary": False, "created_at": utc_now().isoformat()}
        ]
        for d in demo_initial:
            await contacts_col.insert_one(d)
            formatted.append(ContactResponse(
                id=d["id"],
                user_id=d["user_id"],
                name=d["name"],
                relationship=d["relationship"],
                phone=d["phone"],
                email=d["email"],
                preferred_method=d["preferred_method"],
                is_primary=d["is_primary"],
                created_at=datetime.fromisoformat(d["created_at"])
            ))

    return ContactListResponse(total=len(formatted), items=formatted)

@router.post("/contacts", response_model=ContactResponse, status_code=status.HTTP_201_CREATED)
async def create_emergency_contact(contact_in: ContactCreate, user_id: str = Query(default="demo_user")):
    contacts_col = db_manager.get_collection("contacts")
    contact_id = str(uuid.uuid4())
    now_iso = utc_now().isoformat()

    doc = {
        "_id": contact_id,
        "id": contact_id,
        "user_id": user_id,
        "name": contact_in.name.strip(),
        "relationship": contact_in.relationship.strip(),
        "phone": contact_in.phone.strip(),
        "email": contact_in.email.strip() if contact_in.email else None,
        "preferred_method": contact_in.preferred_method.value if hasattr(contact_in.preferred_method, 'value') else str(contact_in.preferred_method),
        "is_primary": contact_in.is_primary,
        "created_at": now_iso
    }

    await contacts_col.insert_one(doc)
    logger.info(f"Created emergency contact: {doc['name']} ({doc['relationship']})")

    return ContactResponse(
        id=contact_id,
        user_id=user_id,
        name=doc["name"],
        relationship=doc["relationship"],
        phone=doc["phone"],
        email=doc["email"],
        preferred_method=contact_in.preferred_method,
        is_primary=contact_in.is_primary,
        created_at=datetime.fromisoformat(now_iso)
    )

@router.delete("/contacts/{contact_id}", status_code=status.HTTP_200_OK)
async def delete_emergency_contact(contact_id: str, user_id: str = Query(default="demo_user")):
    contacts_col = db_manager.get_collection("contacts")
    result = await contacts_col.delete_one({"_id": contact_id})
    if result.deleted_count == 0:
        result = await contacts_col.delete_one({"id": contact_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact not found")

    return {"message": "Contact deleted successfully", "id": contact_id}

@router.post("/notify-contact", response_model=NotificationDispatchResult)
async def notify_trusted_contacts(request: NotifyContactRequest, user_id: str = Query(default="demo_user")):
    contacts_col = db_manager.get_collection("contacts")
    cursor = contacts_col.find({"user_id": user_id})
    all_contacts = await cursor.to_list(100)

    target_contacts = []
    if request.contact_ids:
        target_contacts = [c for c in all_contacts if str(c.get("_id") or c.get("id")) in request.contact_ids]
    else:
        target_contacts = all_contacts

    if not target_contacts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No emergency contacts configured. Please add at least one contact first."
        )

    situation_data = None
    if request.situation_id:
        history_col = db_manager.get_collection("assessments")
        situation_data = await history_col.find_one({"_id": request.situation_id})

    loc_dict = None
    if request.include_location and (request.latitude or request.address):
        loc_dict = {
            "latitude": request.latitude,
            "longitude": request.longitude,
            "address": request.address
        }

    dispatch_res = await NotificationService.dispatch_emergency_alert(
        contacts=target_contacts,
        situation_text=situation_data.get("situation") if situation_data else None,
        custom_message=request.custom_message,
        risk_score=situation_data.get("risk_score") if situation_data else 85,
        risk_level=situation_data.get("risk_level") if situation_data else "CRITICAL",
        location=loc_dict
    )

    return dispatch_res
