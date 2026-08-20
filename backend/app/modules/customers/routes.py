from typing import List, Any
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api import deps
from app.modules.users.models import User
from app.modules.customers import schemas, service

router = APIRouter()

@router.get("/", response_model=List[schemas.CustomerRead])
def read_customers(
    db: Session = Depends(deps.get_db),
    skip: int = Query(0, description="Skip N records"),
    limit: int = Query(100, description="Limit to N records"),
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    return service.get_customers(db, skip=skip, limit=limit)

@router.post("/", response_model=schemas.CustomerRead)
def create_customer(
    *,
    db: Session = Depends(deps.get_db),
    customer_in: schemas.CustomerCreate,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    return service.create_customer(db=db, customer_in=customer_in, current_user=current_user)

@router.put("/{customer_id}", response_model=schemas.CustomerRead)
def update_customer(
    *,
    db: Session = Depends(deps.get_db),
    customer_id: int,
    customer_in: schemas.CustomerUpdate,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    return service.update_customer(db=db, customer_id=customer_id, customer_in=customer_in, current_user=current_user)
