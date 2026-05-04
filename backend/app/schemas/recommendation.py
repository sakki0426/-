from pydantic import BaseModel


class RecommendationRequest(BaseModel):
    destination: str
    category: str  # "gourmet" | "tourism" | "souvenir"
    preferences: list[str] = []
    budget: int | None = None
    travel_dates: dict | None = None


class RecommendationItem(BaseModel):
    name: str
    description: str
    category: str
    estimated_cost: int | None
    address: str | None
    latitude: float | None
    longitude: float | None
    rating: float | None
    tags: list[str]
    reason: str


class RecommendationResponse(BaseModel):
    destination: str
    category: str
    items: list[RecommendationItem]
