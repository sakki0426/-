from fastapi import APIRouter, Depends, HTTPException
from app.schemas.maps import SpotSearchRequest, SpotSearchResult, RouteRequest, RouteResponse
from app.services.maps_service import MapsService

router = APIRouter(prefix="/maps", tags=["maps"])


def get_maps_service() -> MapsService:
    return MapsService()


@router.post("/search", response_model=list[SpotSearchResult])
async def search_spots(
    body: SpotSearchRequest,
    maps: MapsService = Depends(get_maps_service),
):
    try:
        return await maps.search_places(
            query=body.query,
            latitude=body.latitude,
            longitude=body.longitude,
            radius_meters=body.radius_meters,
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"地図APIのエラー: {str(e)}")


@router.post("/route", response_model=RouteResponse)
async def get_route(
    body: RouteRequest,
    maps: MapsService = Depends(get_maps_service),
):
    try:
        return await maps.get_route(
            origin_lat=body.origin_lat,
            origin_lng=body.origin_lng,
            destination_lat=body.destination_lat,
            destination_lng=body.destination_lng,
            waypoints=body.waypoints,
            transport_mode=body.transport_mode,
        )
    except (KeyError, IndexError):
        raise HTTPException(status_code=404, detail="ルートが見つかりませんでした")
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"地図APIのエラー: {str(e)}")
