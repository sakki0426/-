from pydantic import BaseModel, field_validator
from datetime import date
import uuid
from app.models.itinerary import TransportMode, SpotCategory


class ItineraryGenerateRequest(BaseModel):
    destination: str
    places: list[str]
    start_date: date
    end_date: date
    daily_start_time: str = "09:00"
    daily_end_time: str = "21:00"
    budget: int | None = None
    transport_mode: TransportMode = TransportMode.transit

    @field_validator("end_date")
    @classmethod
    def end_date_after_start(cls, v: date, info) -> date:
        if "start_date" in info.data and v < info.data["start_date"]:
            raise ValueError("end_date must be after start_date")
        return v


class SpotResponse(BaseModel):
    id: uuid.UUID
    order_index: int
    name: str
    category: SpotCategory
    address: str | None
    latitude: float | None
    longitude: float | None
    place_id: str | None
    visit_duration_minutes: int | None
    scheduled_time: str | None
    estimated_cost: int | None
    notes: str | None

    model_config = {"from_attributes": True}


class SpotUpdate(BaseModel):
    order_index: int | None = None
    name: str | None = None
    scheduled_time: str | None = None
    notes: str | None = None
    estimated_cost: int | None = None


class DayResponse(BaseModel):
    id: uuid.UUID
    day_number: int
    date: date
    notes: str | None
    spots: list[SpotResponse]

    model_config = {"from_attributes": True}


class ItineraryResponse(BaseModel):
    id: uuid.UUID
    title: str
    destination: str
    start_date: date
    end_date: date
    budget: int | None
    transport_mode: TransportMode
    is_shared: bool
    share_token: str | None
    days: list[DayResponse]

    model_config = {"from_attributes": True}


class ItineraryListItem(BaseModel):
    id: uuid.UUID
    title: str
    destination: str
    start_date: date
    end_date: date
    is_shared: bool

    model_config = {"from_attributes": True}
