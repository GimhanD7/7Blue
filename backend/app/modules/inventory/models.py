# pyrefly: ignore [missing-import]
from sqlalchemy import Column, Integer, String, DateTime, Float
from datetime import datetime, timezone
from app.models.base import Base

class InventoryItem(Base):
    __tablename__ = "inventory_items"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True, index=True)
    quantity = Column(Integer, nullable=False, default=0)
    low_stock_threshold = Column(Integer, nullable=False, default=10)
    
    # Commercial fields
    selling_price = Column(Float, nullable=True)
    cost_price = Column(Float, nullable=True)
    category = Column(String(50), nullable=True)
    unit_type = Column(String(20), nullable=True)
    image_url = Column(String(255), nullable=True)
    
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)
