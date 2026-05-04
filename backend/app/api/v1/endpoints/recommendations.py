from fastapi import APIRouter, Depends, HTTPException
from app.schemas.recommendation import RecommendationRequest, RecommendationResponse, RecommendationItem
from app.services.claude_service import ClaudeService

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


def get_claude_service() -> ClaudeService:
    return ClaudeService()


@router.post("", response_model=RecommendationResponse)
async def get_recommendations(
    body: RecommendationRequest,
    claude: ClaudeService = Depends(get_claude_service),
):
    if body.category not in ("gourmet", "tourism", "souvenir"):
        raise HTTPException(status_code=400, detail="category は gourmet / tourism / souvenir のいずれかを指定してください")

    try:
        items_data = await claude.generate_recommendations(
            destination=body.destination,
            category=body.category,
            preferences=body.preferences,
            budget=body.budget,
        )
        items = [RecommendationItem(**item) for item in items_data]
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI APIのエラー: {str(e)}")

    return RecommendationResponse(
        destination=body.destination,
        category=body.category,
        items=items,
    )
