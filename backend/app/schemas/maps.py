from pydantic import BaseModel
from app.models.itinerary import TransportMode, SpotCategory


class SpotSearchRequest(BaseModel):
    query: str
    latitude: float | None = None
    longitude: float | None = None
    radius_meters: int = 5000
    category: SpotCategory | None = None


class SpotSearchResult(BaseModel):
    place_id: str
    name: str
    address: str
    latitude: float
    longitude: float
    rating: float | None
    price_level: int | None
    category: SpotCategory
    photo_url: str | None


class RouteRequest(BaseModel):
    origin_lat: float
    origin_lng: float
    destination_lat: float
    destination_lng: float
    waypoints: list[dict] = []
    transport_mode: TransportMode = TransportMode.transit


class RouteStep(BaseModel):
    instruction: str
    distance_meters: int
    duration_seconds: int
    start_lat: float
    start_lng: float
    end_lat: float
    end_lng: float


class RouteResponse(BaseModel):
    total_distance_meters: int
    total_duration_seconds: int
    transport_mode: TransportMode
    steps: list[RouteStep]
    polyline: str
