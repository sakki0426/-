import uuid
import secrets
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.db.session import get_db
from app.models.itinerary import Itinerary, ItineraryDay, ItinerarySpot
from app.schemas.itinerary import (
    ItineraryGenerateRequest,
    ItineraryResponse,
    ItineraryListItem,
    SpotUpdate,
)
from app.services.claude_service import ClaudeService

router = APIRouter(prefix="/itineraries", tags=["itineraries"])

CURRENT_USER_ID = uuid.UUID("00000000-0000-0000-0000-000000000001")


def get_claude_service() -> ClaudeService:
    return ClaudeService()


async def _load_itinerary(db: AsyncSession, itinerary_id: uuid.UUID) -> Itinerary:
    result = await db.execute(
        select(Itinerary)
        .where(Itinerary.id == itinerary_id)
        .options(selectinload(Itinerary.days).selectinload(ItineraryDay.spots))
    )
    itinerary = result.scalar_one_or_none()
    if not itinerary:
        raise HTTPException(status_code=404, detail="旅程が見つかりません")
    return itinerary


@router.get("", response_model=list[ItineraryListItem])
async def list_itineraries(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Itinerary).where(Itinerary.user_id == CURRENT_USER_ID).order_by(Itinerary.created_at.desc())
    )
    return result.scalars().all()


@router.post("/generate", response_model=ItineraryResponse, status_code=status.HTTP_201_CREATED)
async def generate_itinerary(
    body: ItineraryGenerateRequest,
    db: AsyncSession = Depends(get_db),
    claude: ClaudeService = Depends(get_claude_service),
):
    try:
        data = await claude.generate_itinerary(
            destination=body.destination,
            places=body.places,
            start_date=body.start_date,
            end_date=body.end_date,
            daily_start_time=body.daily_start_time,
            daily_end_time=body.daily_end_time,
            budget=body.budget,
            transport_mode=body.transport_mode,
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI旅程生成エラー: {str(e)}")

    itinerary = Itinerary(
        user_id=CURRENT_USER_ID,
        title=data.get("title", f"{body.destination}の旅"),
        destination=body.destination,
        start_date=body.start_date,
        end_date=body.end_date,
        budget=body.budget,
        transport_mode=body.transport_mode,
        daily_start_time=body.daily_start_time,
        daily_end_time=body.daily_end_time,
    )
    db.add(itinerary)
    await db.flush()

    for day_data in data.get("days", []):
        day = ItineraryDay(
            itinerary_id=itinerary.id,
            day_number=day_data["day_number"],
            date=day_data["date"],
        )
        db.add(day)
        await db.flush()

        for spot_data in day_data.get("spots", []):
            spot = ItinerarySpot(
                day_id=day.id,
                order_index=spot_data["order_index"],
                name=spot_data["name"],
                category=spot_data.get("category", "tourism"),
                address=spot_data.get("address"),
                latitude=spot_data.get("latitude"),
                longitude=spot_data.get("longitude"),
                visit_duration_minutes=spot_data.get("visit_duration_minutes"),
                scheduled_time=spot_data.get("scheduled_time"),
                estimated_cost=spot_data.get("estimated_cost"),
                notes=spot_data.get("notes"),
            )
            db.add(spot)

    await db.commit()
    return await _load_itinerary(db, itinerary.id)


@router.get("/{itinerary_id}", response_model=ItineraryResponse)
async def get_itinerary(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    return await _load_itinerary(db, itinerary_id)


@router.delete("/{itinerary_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_itinerary(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    itinerary = await _load_itinerary(db, itinerary_id)
    await db.delete(itinerary)
    await db.commit()


@router.post("/{itinerary_id}/share")
async def share_itinerary(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    itinerary = await _load_itinerary(db, itinerary_id)
    if not itinerary.share_token:
        itinerary.share_token = secrets.token_urlsafe(32)
    itinerary.is_shared = True
    await db.commit()
    return {"share_token": itinerary.share_token}


@router.patch("/{itinerary_id}/days/{day_id}/spots/{spot_id}", response_model=None)
async def update_spot(
    itinerary_id: uuid.UUID,
    day_id: uuid.UUID,
    spot_id: uuid.UUID,
    body: SpotUpdate,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(ItinerarySpot).where(ItinerarySpot.id == spot_id))
    spot = result.scalar_one_or_none()
    if not spot:
        raise HTTPException(status_code=404, detail="スポットが見つかりません")

    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(spot, field, value)
    await db.commit()
    return {"ok": True}
