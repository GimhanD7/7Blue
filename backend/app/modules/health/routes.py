"""
Health check endpoints.
Used to verify that the API and database are running correctly.
"""

from fastapi import APIRouter, Depends
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session
# pyrefly: ignore [missing-import]
from sqlalchemy import text
from app.db.session import get_db

# Create a router instance for health-related endpoints
router = APIRouter()

@router.get("/")
def read_root():
    """
    Root endpoint. Returns a simple welcome message.
    """
    return {"message": "Welcome to the FastAPI + MySQL Backend!"}

@router.get("/db-test")
def test_db_connection(db: Session = Depends(get_db)):
    """
    Tests the database connection by executing a simple SELECT statement.
    Returns success if the database is reachable.
    """
    try:
        # Execute a simple query to verify the connection
        db.execute(text("SELECT 1"))
        return {"status": "success", "message": "Successfully connected to MySQL database!"}
    except Exception as e:
        return {"status": "error", "message": f"Connection failed: {str(e)}"}
