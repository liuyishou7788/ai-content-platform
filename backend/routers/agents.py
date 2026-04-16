from fastapi import APIRouter, Body
from services.ai_service import ai_service

router = APIRouter(prefix="/api/agents", tags=["agents"])


@router.post("/chat")
async def agent_chat(
    message: str = Body(...),
    context: str = Body(default=""),
    provider: str = Body(default="openai"),
    model: str = Body(default=""),
):
    result = await ai_service.general_chat(message, context)
    return {"reply": result}


@router.post("/video-script")
async def generate_video_script(topic: str = Body(...), duration: int = Body(default=60), style: str = Body(default="吸引人")):
    result = await ai_service.generate_video_script(topic, duration, style)
    return {"script": result}
