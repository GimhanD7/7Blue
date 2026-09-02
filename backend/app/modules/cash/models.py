from sqlalchemy import Column, Integer, String, DateTime, Float, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.models.base import Base


class CashSession(Base):
    """Represents a cash drawer session opened by a cashier/user."""
    __tablename__ = "cash_sessions"

    id              = Column(Integer, primary_key=True, index=True)
    user_id         = Column(Integer, ForeignKey("users.id"), nullable=False)
    opening_balance = Column(Float, nullable=False, default=0.0)
    closing_balance = Column(Float, nullable=True)          # set on close
    expected_cash   = Column(Float, nullable=True)          # calculated on close
    notes           = Column(Text, nullable=True)
    status          = Column(String(20), nullable=False, default="open")  # open | closed
    opened_at       = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    closed_at       = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    user            = relationship("User", backref="cash_sessions")
    transactions    = relationship("CashTransaction", back_populates="session", cascade="all, delete-orphan")


class CashTransaction(Base):
    """Individual cash in/out events during a session."""
    __tablename__ = "cash_transactions"

    id          = Column(Integer, primary_key=True, index=True)
    session_id  = Column(Integer, ForeignKey("cash_sessions.id"), nullable=False)
    type        = Column(String(20), nullable=False)   # cash_in | cash_out | sale
    amount      = Column(Float, nullable=False)
    description = Column(String(255), nullable=True)
    created_at  = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)

    session     = relationship("CashSession", back_populates="transactions")
