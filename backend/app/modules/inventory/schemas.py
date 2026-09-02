from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class InventoryItemBase(BaseModel):
    name: str
    quantity: int = 0
    low_stock_threshold: int = 10
    selling_price: Optional[float] = None
    cost_price: Optional[float] = None
    category: Optional[str] = None
    unit_type: Optional[str] = None
    image_url: Optional[str] = None

class InventoryItemCreate(InventoryItemBase):
    pass

class InventoryItemUpdate(BaseModel):
    name: Optional[str] = None
    quantity: Optional[int] = None
    low_stock_threshold: Optional[int] = None
    selling_price: Optional[float] = None
    cost_price: Optional[float] = None
    category: Optional[str] = None
    unit_type: Optional[str] = None
    image_url: Optional[str] = None

class StockAdjustment(BaseModel):
    quantity_change: int
    reason: str

class InventoryItemRead(InventoryItemBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
