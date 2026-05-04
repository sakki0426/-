import uuid
from datetime import datetime, date
from sqlalchemy import String, DateTime, Date, Integer, Float, ForeignKey, JSON, func, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.session import Base
import enum


class TransportMode(str, enum.Enum):
    walking = "walking"
    transit = "transit"
    bus = "bus"
    driving = "driving"


class SpotCategory(str, enum.Enum):
    tourism = "tourism"
    restaurant = "restaurant"
    souvenir = "souvenir"
    accommodation = "accommodation"
    other = "other"


class Itinerary(Base):
    __tablename__ = "itineraries"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    destination: Mapped[str] = mapped_column(String(255), nullable=False)
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[date] = mapped_column(Date, nullable=False)
    budget: Mapped[int | None] = mapped_column(Integer)
    transport_mode: Mapped[TransportMode] = mapped_column(
        Enum(TransportMode), default=TransportMode.transit
    )
    daily_start_time: Mapped[str] = mapped_column(String(5), default="09:00")
    daily_end_time: Mapped[str] = mapped_column(String(5), default="21:00")
    is_shared: Mapped[bool] = mapped_column(default=False)
    share_token: Mapped[str | None] = mapped_column(String(64), unique=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    days: Mapped[list["ItineraryDay"]] = relationship(
        "ItineraryDay", back_populates="itinerary", cascade="all, delete-orphan"
    )


class ItineraryDay(Base):
    __tablename__ = "itinerary_days"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    itinerary_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("itineraries.id", ondelete="CASCADE"))
    day_number: Mapped[int] = mapped_column(Integer, nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    notes: Mapped[str | None] = mapped_column(String(2000))

    itinerary: Mapped["Itinerary"] = relationship("Itinerary", back_populates="days")
    spots: Mapped[list["ItinerarySpot"]] = relationship(
        "ItinerarySpot", back_populates="day", cascade="all, delete-orphan"
    )


class ItinerarySpot(Base):
    __tablename__ = "itinerary_spots"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    day_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("itinerary_days.id", ondelete="CASCADE"))
    order_index: Mapped[int] = mapped_column(Integer, nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[SpotCategory] = mapped_column(Enum(SpotCategory), default=SpotCategory.tourism)
    address: Mapped[str | None] = mapped_column(String(500))
    latitude: Mapped[float | None] = mapped_column(Float)
    longitude: Mapped[float | None] = mapped_column(Float)
    place_id: Mapped[str | None] = mapped_column(String(255))
    visit_duration_minutes: Mapped[int | None] = mapped_column(Integer)
    scheduled_time: Mapped[str | None] = mapped_column(String(5))
    estimated_cost: Mapped[int | None] = mapped_column(Integer)
    notes: Mapped[str | None] = mapped_column(String(1000))
    extra_data: Mapped[dict | None] = mapped_column(JSON)

    day: Mapped["ItineraryDay"] = relationship("ItineraryDay", back_populates="spots")
