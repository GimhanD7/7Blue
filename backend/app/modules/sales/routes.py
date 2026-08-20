from typing import List, Any, Dict
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api import deps
from app.modules.users.models import User, UserRole
from app.modules.sales import schemas, service

router = APIRouter()

@router.post("/", response_model=schemas.SaleRead)
def process_checkout(
    *,
    db: Session = Depends(deps.get_db),
    sale_in: schemas.SaleCreate,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Process a new POS checkout sale. (Available to all active users/cashiers)
    """
    return service.create_sale(db=db, sale_in=sale_in, current_user=current_user)

@router.get("/", response_model=List[schemas.SaleRead])
def read_sales(
    db: Session = Depends(deps.get_db),
    skip: int = Query(0, description="Skip N records"),
    limit: int = Query(100, description="Limit to N records"),
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Retrieve sales history.
    """
    return service.get_sales(db, skip=skip, limit=limit)

@router.get("/summary/today", response_model=Dict[str, float])
def get_today_summary(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """
    Get summary of today's sales (count and revenue) for the dashboard.
    """
    return service.get_today_sales_summary(db)

@router.get("/report/daily", response_model=Dict[str, Any])
def get_daily_report(
    date: str = Query(None, description="Format YYYY-MM-DD. Defaults to today."),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.require_role([UserRole.admin]))
) -> Any:
    """
    Get aggregated daily sales and profit report.
    """
    return service.get_daily_report(db, date_str=date)
