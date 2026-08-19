from enum import Enum
from typing import Optional, List
from pydantic import BaseModel, Field
from datetime import datetime

class NotificationMethod(str, Enum):
    SMS = "SMS"
    EMAIL = "EMAIL"
    BOTH = "BOTH"

class ContactCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    relationship: str = Field(..., min_length=2, max_length=50)
    phone: str = Field(..., min_length=7, max_length=25)
    email: Optional[str] = Field(default=None)
    preferred_method: NotificationMethod = Field(default=NotificationMethod.SMS)
    is_primary: bool = Field(default=False)

class ContactUpdate(BaseModel):
    name: Optional[str] = None
    relationship: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    preferred_method: Optional[NotificationMethod] = None
    is_primary: Optional[bool] = None

class ContactResponse(BaseModel):
    id: str
    user_id: str
    name: str
    relationship: str
    phone: str
    email: Optional[str] = None
    preferred_method: NotificationMethod
    is_primary: bool
    created_at: datetime

class ContactListResponse(BaseModel):
    total: int
    items: List[ContactResponse]

class NotifyContactRequest(BaseModel):
    contact_ids: Optional[List[str]] = Field(default=None, description="Specific contacts to alert, or None for all active")
    situation_id: Optional[str] = Field(default=None, description="Linked situation assessment ID")
    custom_message: Optional[str] = Field(default=None, description="Optional extra notes from user")
    include_location: bool = Field(default=True)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    address: Optional[str] = None

class NotificationDispatchResult(BaseModel):
    success: bool
    dispatched_count: int
    mode: str = Field(default="SIMULATED", description="SIMULATED (demo) or LIVE (SMS/Email)")
    message: str
    recipients: List[dict]
    timestamp: datetime = Field(default_factory=datetime.utcnow)
