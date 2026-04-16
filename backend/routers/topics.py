from fastapi import APIRouter
from services.ai_service import ai_service

router = APIRouter(prefix="/api/topics", tags=["topics"])


@router.post("/generate")
async def generate_topics(niche: str, count: int = 10, platform: str = "抖音"):
    result = await ai_service.generate_topic_ideas(niche, count, platform)
    return {"topics": result}


@router.get("/trending")
async def get_trending_topics():
    return [
        {"rank": 1, "topic": "职场成长", "heat": 9850},
        {"rank": 2, "topic": "AI工具使用", "heat": 8720},
        {"rank": 3, "topic": "副业赚钱", "heat": 8540},
        {"rank": 4, "topic": "生活方式", "heat": 7210},
        {"rank": 5, "topic": "知识分享", "heat": 6890},
    ]
