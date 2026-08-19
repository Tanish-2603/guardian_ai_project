import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.database.connection import db_manager

@pytest.mark.asyncio
async def test_health_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ONLINE"
        assert "ai_engine" in data
        assert "database" in data

@pytest.mark.asyncio
async def test_analyze_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        payload = {
            "situation": "Someone is following me down a dark street and closing distance",
            "user_id": "test_user"
        }
        response = await client.post("/api/analyze", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "risk_score" in data
        assert "risk_level" in data
        assert data["risk_score"] >= 60
        assert len(data["risk_factors"]) >= 1
        assert len(data["recommended_actions"]) >= 1

@pytest.mark.asyncio
async def test_contacts_crud_and_notify():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        # 1. Create contact
        contact_payload = {
            "name": "Alex Mercer",
            "relationship": "Roommate",
            "phone": "+1 (555) 345-6789",
            "email": "alex@example.com",
            "preferred_method": "SMS",
            "is_primary": True
        }
        create_res = await client.post("/api/contacts?user_id=test_user", json=contact_payload)
        assert create_res.status_code == 201
        contact_id = create_res.json()["id"]

        # 2. List contacts
        list_res = await client.get("/api/contacts?user_id=test_user")
        assert list_res.status_code == 200
        assert list_res.json()["total"] >= 1

        # 3. Notify contact
        notify_res = await client.post("/api/notify-contact?user_id=test_user", json={
            "contact_ids": [contact_id],
            "custom_message": "Test safety alert dispatch"
        })
        assert notify_res.status_code == 200
        assert notify_res.json()["success"] is True
        assert notify_res.json()["dispatched_count"] == 1

        # 4. Delete contact
        del_res = await client.delete(f"/api/contacts/{contact_id}?user_id=test_user")
        assert del_res.status_code == 200

@pytest.mark.asyncio
async def test_safe_places_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/safe-places?lat=37.7749&lng=-122.4194")
        assert response.status_code == 200
        data = response.json()
        assert "places" in data
        assert len(data["places"]) >= 3
        first_place = data["places"][0]
        assert "name" in first_place
        assert "category" in first_place
        assert "distance_miles" in first_place
