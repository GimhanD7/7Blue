from typing import Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException
from datetime import datetime, timezone

from app.modules.cash.models import CashSession, CashTransaction
from app.modules.cash import schemas


def get_open_session(db: Session, user_id: int):
    return db.query(CashSession).filter(
        CashSession.user_id == user_id,
        CashSession.status == "open"
    ).first()


def open_session(db: Session, user_id: int, data: schemas.CashSessionOpen) -> CashSession:
    existing = get_open_session(db, user_id)
    if existing:
        raise HTTPException(status_code=400, detail="You already have an open cash session.")

    session = CashSession(
        user_id=user_id,
        opening_balance=data.opening_balance,
        status="open",
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def close_session(db: Session, user_id: int, data: Optional[schemas.CashSessionClose] = None) -> Optional[CashSession]:
    session = get_open_session(db, user_id)
    if not session:
        return None

    # Calculate total cash_in and cash_out from transactions
    cash_in  = sum(t.amount for t in session.transactions if t.type in ("cash_in", "sale"))
    cash_out = sum(t.amount for t in session.transactions if t.type == "cash_out")
    expected = round(session.opening_balance + cash_in - cash_out, 2)

    closing_bal = data.closing_balance if (data and data.closing_balance is not None) else expected
    notes       = data.notes if (data and data.notes) else "Auto-closed on logout"

    session.closing_balance = closing_bal
    session.expected_cash   = expected
    session.notes           = notes
    session.status          = "closed"
    session.closed_at       = datetime.now(timezone.utc)

    db.commit()
    db.refresh(session)
    return session


def add_transaction(
    db: Session,
    user_id: int,
    data: schemas.CashTransactionCreate
) -> CashTransaction:
    session = get_open_session(db, user_id)
    if not session:
        raise HTTPException(status_code=400, detail="No open cash session. Please open a cash drawer first.")

    if data.type not in ("cash_in", "cash_out"):
        raise HTTPException(status_code=400, detail="type must be 'cash_in' or 'cash_out'.")

    txn = CashTransaction(
        session_id=session.id,
        type=data.type,
        amount=data.amount,
        description=data.description,
    )
    db.add(txn)
    db.commit()
    db.refresh(txn)
    return txn


def get_session_history(db: Session, user_id: int, limit: int = 20):
    return (
        db.query(CashSession)
        .filter(CashSession.user_id == user_id)
        .order_by(CashSession.opened_at.desc())
        .limit(limit)
        .all()
    )


def record_sale_transaction(db: Session, session: CashSession, amount: float) -> None:
    """Called internally when a cash sale is made to record the cash inflow."""
    txn = CashTransaction(
        session_id=session.id,
        type="sale",
        amount=amount,
        description="POS cash sale",
    )
    db.add(txn)
    db.commit()
