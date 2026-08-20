from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import List, Optional

class SaleItemCreate(BaseModel):
    inventory_item_id: int
    quantity: int

class SaleCreate(BaseModel):
    payment_method: str
    customer_id: Optional[int] = None
    items: List[SaleItemCreate]

class SaleItemRead(BaseModel):
    id: int
    inventory_item_id: int
    quantity: int
    unit_price: float
    unit_cost: float
    subtotal: float
    
    model_config = ConfigDict(from_attributes=True)

class SaleRead(BaseModel):
    id: int
    total_amount: float
    payment_method: str
    cashier_id: int
    customer_id: Optional[int] = None
    created_at: datetime
    items: List[SaleItemRead]

    model_config = ConfigDict(from_attributes=True)
