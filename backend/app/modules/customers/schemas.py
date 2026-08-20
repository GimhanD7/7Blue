from pydantic import BaseModel, ConfigDict, EmailStr
from datetime import datetime
from typing import Optional

class CustomerBase(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[EmailStr] = None

class CustomerCreate(CustomerBase):
    pass

class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None

class CustomerRead(CustomerBase):
    id: int
    created_at: datetime
    total_spent: float = 0.0
    total_orders: int = 0

    model_config = ConfigDict(from_attributes=True)
