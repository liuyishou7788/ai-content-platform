from fastapi import APIRouter
from database import get_db

router = APIRouter(prefix="/api/boss", tags=["boss"])


@router.get("/overview")
async def get_boss_overview():
    async with get_db() as db:
        cursor = await db.execute("SELECT COUNT(*) as count FROM videos")
        video_count = (await cursor.fetchone())[0] or 0

        cursor = await db.execute("SELECT COUNT(*) as count FROM channels")
        channel_count = (await cursor.fetchone())[0] or 0

        cursor = await db.execute("SELECT COUNT(*) as count FROM tasks WHERE status = 'pending'")
        pending_tasks = (await cursor.fetchone())[0] or 0

        cursor = await db.execute("SELECT COUNT(*) as count FROM personas")
        persona_count = (await cursor.fetchone())[0] or 0

        cursor = await db.execute("SELECT COUNT(*) as count FROM products")
        product_count = (await cursor.fetchone())[0] or 0

        return {
            "video_count": video_count,
            "channel_count": channel_count,
            "pending_tasks": pending_tasks,
            "persona_count": persona_count,
            "product_count": product_count,
        }
