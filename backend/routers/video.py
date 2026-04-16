from fastapi import APIRouter, HTTPException
from database import get_db, row_to_dict
from models.video import VideoCreate, VideoOut, VideoUpdate

router = APIRouter(prefix="/api/videos", tags=["videos"])


@router.get("", response_model=list[VideoOut])
async def list_videos(status: str = None, platform: str = None, search: str = None):
    async with get_db() as db:
        query = "SELECT * FROM videos WHERE 1=1"
        params = []
        if status:
            query += " AND status = ?"
            params.append(status)
        if platform:
            query += " AND platform = ?"
            params.append(platform)
        if search:
            query += " AND (title LIKE ? OR description LIKE ?)"
            params.extend([f"%{search}%", f"%{search}%"])
        query += " ORDER BY created_at DESC"
        cursor = await db.execute(query, params)
        rows = await cursor.fetchall()
        return [await row_to_dict(r) for r in rows]


@router.post("", response_model=VideoOut)
async def create_video(video: VideoCreate):
    async with get_db() as db:
        cursor = await db.execute(
            """INSERT INTO videos (title, type, duration, status, views, likes, platform, cover_url, video_url, description)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                video.title, video.type, video.duration, video.status,
                video.views, video.likes, video.platform, video.cover_url,
                video.video_url, video.description,
            ),
        )
        await db.commit()
        cursor = await db.execute("SELECT * FROM videos WHERE id = ?", (cursor.lastrowid,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.get("/{video_id}", response_model=VideoOut)
async def get_video(video_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM videos WHERE id = ?", (video_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Video not found")
        return await row_to_dict(row)


@router.put("/{video_id}", response_model=VideoOut)
async def update_video(video_id: int, video: VideoUpdate):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM videos WHERE id = ?", (video_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Video not found")

        updates = {k: v for k, v in video.model_dump().items() if v is not None}
        if updates:
            set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
            await db.execute(
                f"UPDATE videos SET {set_clause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                (*updates.values(), video_id),
            )
            await db.commit()

        cursor = await db.execute("SELECT * FROM videos WHERE id = ?", (video_id,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.delete("/{video_id}")
async def delete_video(video_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM videos WHERE id = ?", (video_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Video not found")
        await db.execute("DELETE FROM videos WHERE id = ?", (video_id,))
        await db.commit()
        return {"message": "Video deleted"}
