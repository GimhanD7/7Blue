"""
Main application entry point.
Initializes the FastAPI app, sets up middleware, and includes API routers.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routers import api_router
from app.db.session import engine
from app.models.base import Base
from app.modules.users.models import User
from app.modules.audit.models import ActivityLog
from app.modules.inventory.models import InventoryItem
from app.modules.sales.models import Sale, SaleItem
from app.modules.customers.models import Customer
from app.modules.suppliers.models import Supplier, PurchaseBatch
from app.modules.orders.models import Order, OrderItem
from app.modules.cash.models import CashSession, CashTransaction

import os
# pyrefly: ignore [missing-import]
from sqlalchemy import inspect, text

# Create database tables or run migrations.sql if tables don't exist
def init_db():
    inspector = inspect(engine)
    if not inspector.has_table("users"):
        print("Database tables not found. Auto-running migrations.sql...")
        migration_file_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "migrations.sql")
        if os.path.exists(migration_file_path):
            with engine.begin() as conn:
                with open(migration_file_path, "r") as f:
                    sql_script = f.read()
                
                # Split and execute statements
                statements = [s.strip() for s in sql_script.split(';') if s.strip()]
                for stmt in statements:
                    conn.execute(text(stmt))
            print("Successfully executed migrations.sql.")
        else:
            print("migrations.sql not found. Falling back to SQLAlchemy create_all.")
            Base.metadata.create_all(bind=engine)
    else:
        # Fallback to create_all to ensure any new models not in SQL are created
        Base.metadata.create_all(bind=engine)

    # Ensure delivery fields exist in orders table
    try:
        if inspector.has_table("orders"):
            cols = [c["name"] for c in inspector.get_columns("orders")]
            with engine.begin() as conn:
                if "delivery_address" not in cols:
                    conn.execute(text("ALTER TABLE `orders` ADD COLUMN `delivery_address` VARCHAR(255) NULL"))
                if "contact_phone" not in cols:
                    conn.execute(text("ALTER TABLE `orders` ADD COLUMN `contact_phone` VARCHAR(50) NULL"))
                if "delivery_notes" not in cols:
                    conn.execute(text("ALTER TABLE `orders` ADD COLUMN `delivery_notes` VARCHAR(255) NULL"))
    except Exception as e:
        print(f"Notice during orders schema update: {e}")

init_db()

def create_app() -> FastAPI:
    """
    Factory function to create and configure the FastAPI application.
    """
    app = FastAPI(title=settings.APP_NAME)

    # Configure CORS (Cross-Origin Resource Sharing)
    # This allows the React frontend to communicate with this backend
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:5174",
            "http://127.0.0.1:5174",
            "http://localhost:8000",
            "http://127.0.0.1:8000",
        ],
        allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Include all API routes from the router configuration
    app.include_router(api_router)

    return app

# The FastAPI application instance
app = create_app()

if __name__ == "__main__":
    import uvicorn
    # Run the application with auto-restart (reload) enabled
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
