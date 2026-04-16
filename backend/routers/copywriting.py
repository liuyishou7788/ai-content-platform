from fastapi import APIRouter
from services.ai_service import ai_service

router = APIRouter(prefix="/api/copywriting", tags=["copywriting"])


@router.post("/generate")
async def generate_copywriting(topic: str, style: str = "friendly", length: str = "medium"):
    result = await ai_service.generate_copywriting(topic, style, length)
    return {"content": result}


@router.post("/check-prohibited")
async def check_prohibited(text: str):
    result = await ai_service.check_prohibited_words(text)
    return result
