"""
Base model for SQLAlchemy.
All ORM models should inherit from this Base class.
"""

# pyrefly: ignore [missing-import]
from sqlalchemy.ext.declarative import declarative_base

# The base class for all SQLAlchemy declarative models
Base = declarative_base()
