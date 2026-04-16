from fastapi import APIRouter

router = APIRouter(prefix="/api/operations", tags=["operations"])


@router.get("/stats")
async def get_operations_stats():
    return {
        "active_channels": 5,
        "total_content": 128,
        "pending_tasks": 12,
        "completed_today": 8,
    }
