from fastapi import APIRouter

router = APIRouter(prefix="/api/marketing", tags=["marketing"])


@router.get("/campaigns")
async def list_campaigns():
    return [
        {"id": 1, "name": "春季营销活动", "status": "active", "budget": 50000},
        {"id": 2, "name": "新品首发推广", "status": "draft", "budget": 30000},
    ]


@router.get("/analytics")
async def get_analytics():
    return {
        "total_views": 125000,
        "total_likes": 8900,
        "conversion_rate": 3.2,
        "engagement_rate": 7.1,
    }
