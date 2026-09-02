from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class CashTransactionRead(BaseModel):
    id:          int
    session_id:  int
    type:        str
    amount:      float
    description: Optional[str] = None
    created_at:  datetime

    class Config:
        from_attributes = True


class CashSessionOpen(BaseModel):
    opening_balance: float


class CashSessionClose(BaseModel):
    closing_balance: Optional[float] = None
    notes: Optional[str] = None


class CashTransactionCreate(BaseModel):
    type:        str   # cash_in | cash_out
    amount:      float
    description: Optional[str] = None


class CashSessionRead(BaseModel):
    id:               int
    user_id:          int
    opening_balance:  float
    closing_balance:  Optional[float] = None
    expected_cash:    Optional[float] = None
    notes:            Optional[str]   = None
    status:           str
    opened_at:        datetime
    closed_at:        Optional[datetime] = None
    transactions:     List[CashTransactionRead] = []

    class Config:
        from_attributes = True
