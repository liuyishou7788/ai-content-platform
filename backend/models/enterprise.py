from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class EnterpriseBase(BaseModel):
    name: str
    industry: Optional[str] = None
    target_market: Optional[str] = None
    market_position: Optional[str] = None
    business_model: Optional[str] = None
    status: str = "active"


class EnterpriseCreate(EnterpriseBase):
    pass


class EnterpriseUpdate(BaseModel):
    name: Optional[str] = None
    industry: Optional[str] = None
    target_market: Optional[str] = None
    market_position: Optional[str] = None
    business_model: Optional[str] = None
    status: Optional[str] = None


class EnterpriseOut(EnterpriseBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
