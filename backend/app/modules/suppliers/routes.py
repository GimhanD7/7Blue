from typing import List, Any
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api import deps
from app.modules.users.models import User, UserRole
from app.modules.suppliers import schemas, service

router = APIRouter()

@router.get("/", response_model=List[schemas.SupplierRead])
def read_suppliers(
    db: Session = Depends(deps.get_db),
    skip: int = Query(0), limit: int = Query(100),
    current_user: User = Depends(deps.require_role([UserRole.admin]))
) -> Any:
    return service.get_suppliers(db, skip=skip, limit=limit)

@router.post("/", response_model=schemas.SupplierRead)
def create_supplier(
    *, db: Session = Depends(deps.get_db), supplier_in: schemas.SupplierCreate,
    current_user: User = Depends(deps.require_role([UserRole.admin]))
) -> Any:
    return service.create_supplier(db=db, supplier_in=supplier_in, current_user=current_user)

@router.get("/batches", response_model=List[schemas.PurchaseBatchRead])
def read_purchase_batches(
    db: Session = Depends(deps.get_db),
    skip: int = Query(0), limit: int = Query(100),
    current_user: User = Depends(deps.require_role([UserRole.admin]))
) -> Any:
    return service.get_purchase_batches(db, skip=skip, limit=limit)

@router.post("/batches", response_model=schemas.PurchaseBatchRead)
def create_purchase_batch(
    *, db: Session = Depends(deps.get_db), batch_in: schemas.PurchaseBatchCreate,
    current_user: User = Depends(deps.require_role([UserRole.admin]))
) -> Any:
    return service.create_purchase_batch(db=db, batch_in=batch_in, current_user=current_user)
