from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class SupplierBase(BaseModel):
    name: str
    contact_info: Optional[str] = None

class SupplierCreate(SupplierBase):
    pass

class SupplierUpdate(BaseModel):
    name: Optional[str] = None
    contact_info: Optional[str] = None

class SupplierRead(SupplierBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class PurchaseBatchCreate(BaseModel):
    supplier_id: int
    inventory_item_id: int
    quantity: int
    unit_cost: float
    reference_number: Optional[str] = None

class PurchaseBatchRead(BaseModel):
    id: int
    supplier_id: int
    inventory_item_id: int
    quantity: int
    unit_cost: float
    reference_number: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
