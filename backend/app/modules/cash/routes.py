from typing import List, Optional, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api import deps
from app.modules.users.models import User
from app.modules.cash import schemas, service

router = APIRouter()


@router.get("/session/current", response_model=Optional[schemas.CashSessionRead])
def get_current_session(
    db:           Session = Depends(deps.get_db),
    current_user: User    = Depends(deps.get_current_active_user),
) -> Any:
    """Return the currently open session for the calling user, or null."""
    return service.get_open_session(db, current_user.id)


@router.post("/session/open", response_model=schemas.CashSessionRead)
def open_cash_session(
    *,
    db:           Session               = Depends(deps.get_db),
    data:         schemas.CashSessionOpen,
    current_user: User                  = Depends(deps.get_current_active_user),
) -> Any:
    """Open a new cash drawer session."""
    return service.open_session(db, current_user.id, data)


@router.post("/session/close", response_model=Optional[schemas.CashSessionRead])
def close_cash_session(
    *,
    db:           Session                         = Depends(deps.get_db),
    data:         Optional[schemas.CashSessionClose] = None,
    current_user: User                            = Depends(deps.get_current_active_user),
) -> Any:
    """Close the current open cash drawer session."""
    return service.close_session(db, current_user.id, data)


@router.post("/session/auto-close", response_model=Optional[schemas.CashSessionRead])
def auto_close_cash_session(
    *,
    db:           Session = Depends(deps.get_db),
    current_user: User    = Depends(deps.get_current_active_user),
) -> Any:
    """Auto-close active cash drawer on logout using expected balance."""
    return service.close_session(db, current_user.id, None)


@router.post("/transaction", response_model=schemas.CashTransactionRead)
def add_cash_transaction(
    *,
    db:           Session                       = Depends(deps.get_db),
    data:         schemas.CashTransactionCreate,
    current_user: User                          = Depends(deps.get_current_active_user),
) -> Any:
    """Add a manual cash in/out transaction to the open session."""
    return service.add_transaction(db, current_user.id, data)


@router.get("/history", response_model=List[schemas.CashSessionRead])
def get_history(
    limit:        int     = 20,
    db:           Session = Depends(deps.get_db),
    current_user: User    = Depends(deps.get_current_active_user),
) -> Any:
    """Return past cash sessions for the calling user."""
    return service.get_session_history(db, current_user.id, limit)
