from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AssetBase(BaseModel):
    name: str
    type: str
    size: Optional[int] = None
    path: Optional[str] = None
    url: Optional[str] = None
    mime_type: Optional[str] = None


class AssetCreate(AssetBase):
    pass


class AssetOut(AssetBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
