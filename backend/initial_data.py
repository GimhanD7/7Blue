import logging

from app.db.session import SessionLocal
from app.modules.users.models import User, UserRole
from app.modules.audit.models import ActivityLog
from app.modules.inventory.models import InventoryItem
from app.core.security import get_password_hash
from app.core.config import settings
from app.models.base import Base
from app.db.session import engine

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def init() -> None:
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    user = db.query(User).filter(User.username == "admin").first()
    if not user:
        user = User(
            username="admin",
            email="admin@gmail.com",
            hashed_password=get_password_hash("admin123"),
            role=UserRole.admin,
            is_active=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        logger.info("Created initial admin user (username: user, password: admin123)")
    else:
        logger.info("Admin user already exists")
        
    # Seed initial inventory data
    inventory_items = [
        {
            "name": "500ml Water Bottle", "quantity": 100, "low_stock_threshold": 50,
            "selling_price": 0.50, "cost_price": 0.20, "category": "Finished Good", "unit_type": "Bottle"
        },
        {
            "name": "1.5L Water Bottle", "quantity": 30, "low_stock_threshold": 20,
            "selling_price": 1.20, "cost_price": 0.45, "category": "Finished Good", "unit_type": "Bottle"
        },
        {
            "name": "Dispenser Bottle (19L)", "quantity": 5, "low_stock_threshold": 10,
            "selling_price": 4.50, "cost_price": 1.50, "category": "Finished Good", "unit_type": "Bottle"
        },
        {
            "name": "Empty 19L Bottles", "quantity": 50, "low_stock_threshold": 20,
            "selling_price": None, "cost_price": 4.00, "category": "Packaging", "unit_type": "Bottle"
        }
    ]
    
    for item_data in inventory_items:
        existing_item = db.query(InventoryItem).filter(InventoryItem.name == item_data["name"]).first()
        if not existing_item:
            new_item = InventoryItem(**item_data)
            db.add(new_item)
            logger.info(f"Created initial inventory item: {item_data['name']}")
    db.commit()

if __name__ == "__main__":
    logger.info("Creating initial data")
    init()
    logger.info("Initial data created")
