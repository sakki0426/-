import aiohttp
from app.core.config import get_settings
from app.schemas.maps import SpotSearchResult, RouteResponse, RouteStep
from app.models.itinerary import SpotCategory, TransportMode

settings = get_settings()

TRANSPORT_MODE_MAP = {
    TransportMode.walking: "walking",
    TransportMode.transit: "transit",
    TransportMode.driving: "driving",
    TransportMode.bus: "transit",
}


class MapsService:
    BASE_URL = "https://maps.googleapis.com/maps/api"

    async def search_places(
        self,
        query: str,
        latitude: float | None = None,
        longitude: float | None = None,
        radius_meters: int = 5000,
    ) -> list[SpotSearchResult]:
        params = {
            "query": query,
            "key": settings.google_places_api_key,
            "language": "ja",
        }
        if latitude and longitude:
            params["location"] = f"{latitude},{longitude}"
            params["radius"] = radius_meters

        async with aiohttp.ClientSession() as session:
            async with session.get(f"{self.BASE_URL}/place/textsearch/json", params=params) as resp:
                data = await resp.json()

        results = []
        for place in data.get("results", [])[:10]:
            photo_url = None
            if place.get("photos"):
                ref = place["photos"][0]["photo_reference"]
                photo_url = (
                    f"{self.BASE_URL}/place/photo"
                    f"?maxwidth=400&photo_reference={ref}&key={settings.google_places_api_key}"
                )

            results.append(
                SpotSearchResult(
                    place_id=place["place_id"],
                    name=place["name"],
                    address=place.get("formatted_address", ""),
                    latitude=place["geometry"]["location"]["lat"],
                    longitude=place["geometry"]["location"]["lng"],
                    rating=place.get("rating"),
                    price_level=place.get("price_level"),
                    category=_infer_category(place.get("types", [])),
                    photo_url=photo_url,
                )
            )
        return results

    async def get_route(
        self,
        origin_lat: float,
        origin_lng: float,
        destination_lat: float,
        destination_lng: float,
        waypoints: list[dict],
        transport_mode: TransportMode,
    ) -> RouteResponse:
        params = {
            "origin": f"{origin_lat},{origin_lng}",
            "destination": f"{destination_lat},{destination_lng}",
            "mode": TRANSPORT_MODE_MAP[transport_mode],
            "language": "ja",
            "key": settings.google_maps_api_key,
        }
        if waypoints:
            wp_str = "|".join(f"{w['lat']},{w['lng']}" for w in waypoints)
            params["waypoints"] = wp_str

        async with aiohttp.ClientSession() as session:
            async with session.get(f"{self.BASE_URL}/directions/json", params=params) as resp:
                data = await resp.json()

        route = data["routes"][0]
        leg = route["legs"][0]
        steps = [
            RouteStep(
                instruction=s.get("html_instructions", ""),
                distance_meters=s["distance"]["value"],
                duration_seconds=s["duration"]["value"],
                start_lat=s["start_location"]["lat"],
                start_lng=s["start_location"]["lng"],
                end_lat=s["end_location"]["lat"],
                end_lng=s["end_location"]["lng"],
            )
            for s in leg["steps"]
        ]

        return RouteResponse(
            total_distance_meters=leg["distance"]["value"],
            total_duration_seconds=leg["duration"]["value"],
            transport_mode=transport_mode,
            steps=steps,
            polyline=route["overview_polyline"]["points"],
        )


def _infer_category(types: list[str]) -> SpotCategory:
    if any(t in types for t in ["restaurant", "food", "cafe", "bar"]):
        return SpotCategory.restaurant
    if any(t in types for t in ["lodging", "hotel"]):
        return SpotCategory.accommodation
    if any(t in types for t in ["store", "shop", "shopping_mall"]):
        return SpotCategory.souvenir
    return SpotCategory.tourism
