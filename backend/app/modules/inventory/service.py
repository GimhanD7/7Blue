# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.modules.inventory.models import InventoryItem
from app.modules.inventory.schemas import InventoryItemCreate, InventoryItemUpdate, StockAdjustment
from app.modules.audit.service import log_activity
from app.modules.users.models import User

def get_items(db: Session, skip: int = 0, limit: int = 100):
    return db.query(InventoryItem).offset(skip).limit(limit).all()

def get_item(db: Session, item_id: int):
    return db.query(InventoryItem).filter(InventoryItem.id == item_id).first()

def create_item(db: Session, item_in: InventoryItemCreate, current_user: User):
    existing = db.query(InventoryItem).filter(InventoryItem.name == item_in.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="An item with this name already exist")
    
    item = InventoryItem(
        name=item_in.name,
        quantity=item_in.quantity,
        low_stock_threshold=item_in.low_stock_threshold
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    
    log_activity(
        db=db,
        user_id=current_user.id,
        action="Create Inventory Item",
        resource_type="InventoryItem",
        resource_id=item.id,
        details=f"Created '{item.name}' with {item.quantity} units (Threshold: {item.low_stock_threshold})"
    )
    
    return item

def update_item(db: Session, item_id: int, item_in: InventoryItemUpdate, current_user: User):
    item = get_item(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
        
    update_data = item_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)
        
    db.commit()
    db.refresh(item)
    
    log_activity(
        db=db,
        user_id=current_user.id,
        action="Update Inventory Item",
        resource_type="InventoryItem",
        resource_id=item.id,
        details=f"Updated details for '{item.name}'"
    )
    
    return item

def adjust_stock(db: Session, item_id: int, adjustment: StockAdjustment, current_user: User):
    item = get_item(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
        
    if item.quantity + adjustment.quantity_change < 0:
        raise HTTPException(status_code=400, detail="Cannot reduce stock below 0")
        
    old_quantity = item.quantity
    item.quantity += adjustment.quantity_change
    db.commit()
    db.refresh(item)
    
    action_type = "Add Stock" if adjustment.quantity_change > 0 else "Remove Stock"
    
    log_activity(
        db=db,
        user_id=current_user.id,
        action=action_type,
        resource_type="InventoryItem",
        resource_id=item.id,
        details=f"Changed quantity from {old_quantity} to {item.quantity}. Reason: {adjustment.reason}"
    )
    
    return item
