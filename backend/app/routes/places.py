import logging
from typing import Optional
from fastapi import APIRouter, Query
from app.services.places_service import PlacesService

router = APIRouter(prefix="/safe-places", tags=["Safe Locations"])
logger = logging.getLogger("guardian_ai.routes.places")

@router.get("")
async def get_nearby_safe_places(
    lat: Optional[float] = Query(default=None, description="Current latitude"),
    lng: Optional[float] = Query(default=None, description="Current longitude"),
    radius: float = Query(default=5.0, description="Search radius in miles")
):
    """
    Returns nearby verified public safe havens (Police, Emergency Rooms, Campus Security, Transit hubs).
    Includes direct directions URLs, contact numbers, open hours, and approximate distances.
    """
    places_data = await PlacesService.get_nearby_safe_places(
        latitude=lat,
        longitude=lng,
        radius_miles=radius
    )
    return places_data
