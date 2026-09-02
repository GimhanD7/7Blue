from typing import List
from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.modules.orders.models import Order, OrderItem
from app.modules.orders import schemas
from app.modules.inventory.models import InventoryItem
from app.modules.users.models import User

def create_order(db: Session, order_in: schemas.OrderCreate, current_user: User) -> Order:
    total_amount = 0.0
    order_items = []

    for item_in in order_in.items:
        db_item = db.query(InventoryItem).filter(InventoryItem.id == item_in.inventory_item_id).first()
        if not db_item:
            raise HTTPException(status_code=404, detail=f"Inventory item {item_in.inventory_item_id} not found")
        
        if item_in.quantity <= 0:
            raise HTTPException(status_code=400, detail="Quantity must be greater than 0")
        if db_item.quantity <= 0:
            raise HTTPException(status_code=400, detail=f"'{db_item.name}' is currently out of stock.")
        if item_in.quantity > db_item.quantity:
            raise HTTPException(
                status_code=400, 
                detail=f"Cannot order {item_in.quantity} units of '{db_item.name}'. Only {db_item.quantity} available in stock."
            )

        unit_price = db_item.selling_price if db_item.selling_price is not None else 0.0
        subtotal = unit_price * item_in.quantity
        total_amount += subtotal

        order_items.append(OrderItem(
            inventory_item_id=db_item.id,
            quantity=item_in.quantity,
            unit_price=unit_price,
            subtotal=subtotal
        ))

    db_order = Order(
        user_id=current_user.id,
        total_amount=total_amount,
        status="pending",
        delivery_address=order_in.delivery_address,
        contact_phone=order_in.contact_phone,
        delivery_notes=order_in.delivery_notes,
        items=order_items
    )

    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    return db_order

def get_orders(db: Session, skip: int = 0, limit: int = 100, user_id: int = None) -> List[Order]:
    query = db.query(Order)
    if user_id is not None:
        query = query.filter(Order.user_id == user_id)
    return query.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()

def update_order_status(db: Session, order_id: int, status_update: schemas.OrderUpdateStatus) -> Order:
    db_order = db.query(Order).filter(Order.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # If the order is being marked as completed, validate and deduct inventory
    if db_order.status != "completed" and status_update.status == "completed":
        # 1. First validate all items have enough stock
        for item in db_order.items:
            db_inv_item = db.query(InventoryItem).filter(InventoryItem.id == item.inventory_item_id).first()
            if not db_inv_item:
                raise HTTPException(status_code=404, detail=f"Inventory item ID {item.inventory_item_id} not found")
            if db_inv_item.quantity < item.quantity:
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot complete order: Insufficient stock for '{db_inv_item.name}'. Requested: {item.quantity}, In Stock: {db_inv_item.quantity}"
                )
        
        # 2. Deduct inventory
        for item in db_order.items:
            db_inv_item = db.query(InventoryItem).filter(InventoryItem.id == item.inventory_item_id).first()
            if db_inv_item:
                db_inv_item.quantity -= item.quantity
    
    # If the order was completed, but now it's being cancelled/reverted, add inventory back
    if db_order.status == "completed" and status_update.status != "completed":
        for item in db_order.items:
            db_inv_item = db.query(InventoryItem).filter(InventoryItem.id == item.inventory_item_id).first()
            if db_inv_item:
                db_inv_item.quantity += item.quantity

    db_order.status = status_update.status
    db.commit()
    db.refresh(db_order)
    return db_order
