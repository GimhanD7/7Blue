from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from app.modules.inventory.schemas import InventoryItemRead
from app.modules.users.schemas import UserRead

class OrderItemBase(BaseModel):
    inventory_item_id: int
    quantity: int

class OrderItemCreate(OrderItemBase):
    pass

class OrderItemRead(OrderItemBase):
    id: int
    order_id: int
    unit_price: float
    subtotal: float
    inventory_item: Optional[InventoryItemRead] = None

    class Config:
        from_attributes = True

class OrderBase(BaseModel):
    delivery_address: Optional[str] = None
    contact_phone: Optional[str] = None
    delivery_notes: Optional[str] = None

class OrderCreate(OrderBase):
    items: List[OrderItemCreate]
    delivery_address: Optional[str] = None
    contact_phone: Optional[str] = None
    delivery_notes: Optional[str] = None

class OrderUpdateStatus(BaseModel):
    status: str # pending, accepted, completed, cancelled

class OrderRead(OrderBase):
    id: int
    user_id: int
    total_amount: float
    status: str
    delivery_address: Optional[str] = None
    contact_phone: Optional[str] = None
    delivery_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemRead] = []
    customer: Optional[UserRead] = None

    class Config:
        from_attributes = True
