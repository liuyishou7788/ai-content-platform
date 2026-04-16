from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ChannelBase(BaseModel):
    name: str
    platform: Optional[str] = None
    member_count: int = 0
    description: Optional[str] = None
    avatar_url: Optional[str] = None
    status: str = "active"


class ChannelCreate(ChannelBase):
    pass


class ChannelUpdate(BaseModel):
    name: Optional[str] = None
    platform: Optional[str] = None
    member_count: Optional[int] = None
    description: Optional[str] = None
    avatar_url: Optional[str] = None
    status: Optional[str] = None


class ChannelOut(ChannelBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
