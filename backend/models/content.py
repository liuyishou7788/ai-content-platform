from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ContentBase(BaseModel):
    title: str
    body: Optional[str] = None
    type: str = "article"
    persona_id: Optional[int] = None
    product_id: Optional[int] = None
    status: str = "draft"


class ContentCreate(ContentBase):
    pass


class ContentOut(ContentBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
