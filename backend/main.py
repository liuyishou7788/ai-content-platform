from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from config import settings
from database import init_db
from routers import auth, positioning, video, assets, channels, copywriting, marketing, operations, topics, private_domain, boss, agents


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    yield
    # Shutdown


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount uploads for serving static files
upload_dir = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=upload_dir), name="uploads")

# Include routers
app.include_router(auth.router)
app.include_router(positioning.router)
app.include_router(video.router)
app.include_router(assets.router)
app.include_router(channels.router)
app.include_router(channels.tasks_router)
app.include_router(copywriting.router)
app.include_router(marketing.router)
app.include_router(operations.router)
app.include_router(topics.router)
app.include_router(private_domain.router)
app.include_router(boss.router)
app.include_router(agents.router)


@app.get("/api/dashboard")
async def get_dashboard():
    """Dashboard statistics for the homepage."""
    from database import get_db

    async with get_db() as db:
        def scalar(cursor, col=0):
            r = cursor.fetchone()
            return r[0] if r else 0

        # Video stats
        cursor = await db.execute("SELECT COUNT(*) FROM videos")
        video_count = (await cursor.fetchone())[0]
        cursor = await db.execute("SELECT COALESCE(SUM(views), 0) FROM videos")
        total_views = (await cursor.fetchone())[0]
        cursor = await db.execute("SELECT COALESCE(SUM(likes), 0) FROM videos")
        total_likes = (await cursor.fetchone())[0]

        # Channel stats
        cursor = await db.execute("SELECT COUNT(*) FROM channels")
        channel_count = (await cursor.fetchone())[0]
        cursor = await db.execute("SELECT COALESCE(SUM(member_count), 0) FROM channels")
        total_followers = (await cursor.fetchone())[0]

        # Task stats
        cursor = await db.execute("SELECT COUNT(*) FROM tasks")
        total_tasks = (await cursor.fetchone())[0]
        cursor = await db.execute("SELECT COUNT(*) FROM tasks WHERE status = 'pending'")
        pending_tasks = (await cursor.fetchone())[0]
        cursor = await db.execute("SELECT COUNT(*) FROM tasks WHERE status = 'completed'")
        completed_tasks = (await cursor.fetchone())[0]

        # Persona & Product stats
        cursor = await db.execute("SELECT COUNT(*) FROM personas")
        persona_count = (await cursor.fetchone())[0]
        cursor = await db.execute("SELECT COUNT(*) FROM products")
        product_count = (await cursor.fetchone())[0]

        # Recent videos
        cursor = await db.execute(
            "SELECT * FROM videos ORDER BY created_at DESC LIMIT 5"
        )
        rows = await cursor.fetchall()
        from database import row_to_dict
        recent_videos = [row_to_dict(r) for r in rows]

        return {
            "stats": {
                "video_count": video_count,
                "total_views": total_views,
                "total_likes": total_likes,
                "channel_count": channel_count,
                "total_followers": total_followers,
                "total_tasks": total_tasks,
                "pending_tasks": pending_tasks,
                "completed_tasks": completed_tasks,
                "persona_count": persona_count,
                "product_count": product_count,
            },
            "recent_videos": recent_videos,
        }


@app.get("/api/health")
async def health():
    return {"status": "ok", "app": settings.APP_NAME}


@app.get("/")
async def root():
    return {"message": "AI Content Platform API", "docs": "/docs"}
