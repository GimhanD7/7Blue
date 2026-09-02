from typing import List, Any
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api import deps
from app.modules.users.models import User, UserRole
from app.modules.orders import schemas, service

router = APIRouter()

@router.post("/", response_model=schemas.OrderRead)
def submit_order(
    *,
    db: Session = Depends(deps.get_db),
    order_in: schemas.OrderCreate,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Submit a new order. Accessible by customers.
    """
    return service.create_order(db=db, order_in=order_in, current_user=current_user)

@router.get("/", response_model=List[schemas.OrderRead])
def read_orders(
    db: Session = Depends(deps.get_db),
    skip: int = Query(0, description="Skip N records"),
    limit: int = Query(100, description="Limit to N records"),
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Retrieve orders. Cashiers/admins see all, customers see their own.
    """
    if current_user.role == UserRole.customer:
        return service.get_orders(db, skip=skip, limit=limit, user_id=current_user.id)
    return service.get_orders(db, skip=skip, limit=limit)

@router.put("/{order_id}/status", response_model=schemas.OrderRead)
def update_order_status(
    *,
    db: Session = Depends(deps.get_db),
    order_id: int,
    status_update: schemas.OrderUpdateStatus,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Update order status. Only cashiers/admins can do this.
    """
    # Simple role check, a more robust system might use specific permission dependencies
    if current_user.role == UserRole.customer:
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return service.update_order_status(db=db, order_id=order_id, status_update=status_update)
