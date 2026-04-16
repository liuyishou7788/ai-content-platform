from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class VideoBase(BaseModel):
    title: str
    type: str = "short"
    duration: Optional[int] = None
    status: str = "draft"
    views: int = 0
    likes: int = 0
    platform: Optional[str] = None
    cover_url: Optional[str] = None
    video_url: Optional[str] = None
    description: Optional[str] = None


class VideoCreate(VideoBase):
    pass


class VideoUpdate(BaseModel):
    title: Optional[str] = None
    type: Optional[str] = None
    duration: Optional[int] = None
    status: Optional[str] = None
    views: Optional[int] = None
    likes: Optional[int] = None
    platform: Optional[str] = None
    cover_url: Optional[str] = None
    video_url: Optional[str] = None
    description: Optional[str] = None


class VideoOut(VideoBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
