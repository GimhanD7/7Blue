from typing import List, Any
from fastapi import APIRouter, Depends, Query
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session

from app.api import deps
from app.modules.users.models import User, UserRole
from app.modules.inventory import schemas, service

router = APIRouter()

@router.get("/", response_model=List[schemas.InventoryItemRead])
def read_inventory_items(
    db: Session = Depends(deps.get_db),
    skip: int = Query(0, description="Skip N records"),
    limit: int = Query(100, description="Limit to N records"),
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Retrieve inventory items. (Available to all active users)
    """
    items = service.get_items(db, skip=skip, limit=limit)
    return items

@router.get("/low-stock/count", response_model=int)
def get_low_stock_count(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Get the total number of items currently low in stock.
    """
    try:
        from app.modules.inventory.models import InventoryItem
        count = db.query(InventoryItem).filter(InventoryItem.quantity <= InventoryItem.low_stock_threshold).count()
        return count or 0
    except Exception:
        return 0

@router.post("/", response_model=schemas.InventoryItemRead)
def create_inventory_item(
    *,
    db: Session = Depends(deps.get_db),
    item_in: schemas.InventoryItemCreate,
    current_user: User = Depends(deps.require_role([UserRole.admin]))
) -> Any:
    """
    Create new inventory item. (Admin only)
    """
    return service.create_item(db=db, item_in=item_in, current_user=current_user)

@router.put("/{item_id}", response_model=schemas.InventoryItemRead)
def update_inventory_item(
    *,
    db: Session = Depends(deps.get_db),
    item_id: int,
    item_in: schemas.InventoryItemUpdate,
    current_user: User = Depends(deps.require_role([UserRole.admin]))
) -> Any:
    """
    Update inventory item. (Admin only)
    """
    return service.update_item(db=db, item_id=item_id, item_in=item_in, current_user=current_user)

@router.post("/{item_id}/adjust", response_model=schemas.InventoryItemRead)
def adjust_inventory_stock(
    *,
    db: Session = Depends(deps.get_db),
    item_id: int,
    adjustment: schemas.StockAdjustment,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Adjust inventory stock. (Available to all active users)
    """
    return service.adjust_stock(db=db, item_id=item_id, adjustment=adjustment, current_user=current_user)
