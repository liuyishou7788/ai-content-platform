from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class PersonaBase(BaseModel):
    name: str
    category: Optional[str] = None
    description: Optional[str] = None
    tags: list[str] = []
    avatar: Optional[str] = None


class PersonaCreate(PersonaBase):
    pass


class PersonaUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    tags: Optional[list[str]] = None
    avatar: Optional[str] = None


class PersonaOut(PersonaBase):
    id: int
    view_count: int = 0
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
