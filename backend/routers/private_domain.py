from fastapi import APIRouter

router = APIRouter(prefix="/api/private-domain", tags=["private_domain"])


@router.get("/fans")
async def get_private_domain_fans():
    return {
        "total_fans": 12500,
        "daily_growth": 45,
        "active_rate": 68.5,
    }


@router.get("/content")
async def get_private_domain_content():
    return [
        {"id": 1, "title": "早安问候语", "sent": 1200, "open_rate": 72.5},
        {"id": 2, "title": "每周干货分享", "sent": 890, "open_rate": 65.2},
    ]
