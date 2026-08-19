import uuid
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Header, Depends
from app.schemas.auth import UserRegister, UserLogin, TokenResponse, UserResponse
from app.database.connection import db_manager
from app.utils.security import get_password_hash, verify_password, create_access_token, decode_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])
logger = logging.getLogger("guardian_ai.routes.auth")

def utc_now():
    return datetime.now(timezone.utc)

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserRegister):
    users_col = db_manager.get_collection("users")
    existing = await users_col.find_one({"email": user_in.email.lower()})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )

    user_id = str(uuid.uuid4())
    now_iso = utc_now().isoformat()
    user_doc = {
        "_id": user_id,
        "id": user_id,
        "email": user_in.email.lower(),
        "password_hash": get_password_hash(user_in.password),
        "full_name": user_in.full_name,
        "phone": user_in.phone,
        "created_at": now_iso
    }

    await users_col.insert_one(user_doc)
    token = create_access_token({"sub": user_id, "email": user_doc["email"]})

    user_clean = {
        "id": user_id,
        "email": user_doc["email"],
        "full_name": user_doc["full_name"],
        "phone": user_doc["phone"],
        "created_at": now_iso
    }

    return TokenResponse(access_token=token, token_type="bearer", user=user_clean)

@router.post("/login", response_model=TokenResponse)
async def login(user_in: UserLogin):
    users_col = db_manager.get_collection("users")
    user = await users_col.find_one({"email": user_in.email.lower()})
    if not user or not verify_password(user_in.password, user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    token = create_access_token({"sub": str(user.get("_id") or user.get("id")), "email": user["email"]})
    user_clean = {
        "id": str(user.get("_id") or user.get("id")),
        "email": user["email"],
        "full_name": user.get("full_name", "User"),
        "phone": user.get("phone"),
        "created_at": str(user.get("created_at", utc_now().isoformat()))
    }
    return TokenResponse(access_token=token, token_type="bearer", user=user_clean)

@router.get("/me", response_model=UserResponse)
async def get_current_user(authorization: str = Header(default="")):
    if not authorization or not authorization.startswith("Bearer "):
        return UserResponse(
            id="demo_user",
            email="demo@guardianai.secure",
            full_name="Hackathon Demo Responder",
            phone="+1 (555) 019-2026",
            created_at=utc_now().isoformat()
        )

    token = authorization.split(" ")[1]
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        return UserResponse(
            id="demo_user",
            email="demo@guardianai.secure",
            full_name="Hackathon Demo Responder",
            phone="+1 (555) 019-2026",
            created_at=utc_now().isoformat()
        )

    user_id = payload["sub"]
    users_col = db_manager.get_collection("users")
    user = await users_col.find_one({"_id": user_id})
    if not user:
        user = await users_col.find_one({"id": user_id})

    if not user:
        return UserResponse(
            id="demo_user",
            email="demo@guardianai.secure",
            full_name="Hackathon Demo Responder",
            phone="+1 (555) 019-2026",
            created_at=utc_now().isoformat()
        )

    return UserResponse(
        id=str(user.get("_id") or user.get("id")),
        email=user.get("email", ""),
        full_name=user.get("full_name", "User"),
        phone=user.get("phone"),
        created_at=str(user.get("created_at", utc_now().isoformat()))
    )
