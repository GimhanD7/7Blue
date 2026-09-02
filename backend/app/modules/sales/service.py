from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi import HTTPException
from app.modules.sales.models import Sale, SaleItem
from app.modules.sales.schemas import SaleCreate
from app.modules.inventory.models import InventoryItem
from app.modules.audit.service import log_activity
from app.modules.users.models import User
from datetime import datetime, timezone, timedelta

def create_sale(db: Session, sale_in: SaleCreate, current_user: User):
    if not sale_in.items:
        raise HTTPException(status_code=400, detail="Cannot process an empty sale.")

    total_amount = 0.0
    sale_items = []

    # 1. Verify inventory and calculate total
    for item_in in sale_in.items:
        if item_in.quantity <= 0:
             raise HTTPException(status_code=400, detail="Quantity must be greater than 0.")
             
        inventory_item = db.query(InventoryItem).filter(InventoryItem.id == item_in.inventory_item_id).first()
        if not inventory_item:
            raise HTTPException(status_code=404, detail=f"Inventory item ID {item_in.inventory_item_id} not found.")
            
        if inventory_item.quantity < item_in.quantity:
            raise HTTPException(
                status_code=400, 
                detail=f"Insufficient stock for {inventory_item.name}. Requested: {item_in.quantity}, Available: {inventory_item.quantity}"
            )
            
        unit_price = inventory_item.selling_price or 0.0
        unit_cost = inventory_item.cost_price or 0.0
        subtotal = unit_price * item_in.quantity
        total_amount += subtotal
        
        # Deduct inventory stock
        inventory_item.quantity -= item_in.quantity
        
        # Create sale item object (we'll save it after the sale is created)
        sale_items.append(
            SaleItem(
                inventory_item_id=inventory_item.id,
                quantity=item_in.quantity,
                unit_price=unit_price,
                unit_cost=unit_cost,
                subtotal=subtotal
            )
        )

    # 2. Create the Sale record
    sale = Sale(
        total_amount=total_amount,
        payment_method=sale_in.payment_method,
        cashier_id=current_user.id,
        customer_id=sale_in.customer_id
    )
    db.add(sale)
    db.flush() # flush to get the sale.id

    # 3. Associate and save SaleItems
    for si in sale_items:
        si.sale_id = sale.id
        db.add(si)

    db.commit()
    db.refresh(sale)

    # Record to active cash drawer session if cash payment
    if sale_in.payment_method and sale_in.payment_method.lower() == "cash":
        try:
            from app.modules.cash.service import get_open_session, record_sale_transaction
            active_session = get_open_session(db, current_user.id)
            if active_session:
                record_sale_transaction(db, active_session, total_amount)
        except Exception as e:
            print(f"Notice: Could not record to cash session: {e}")

    # 4. Log the activity
    log_activity(
        db=db,
        user_id=current_user.id,
        action="Process Sale",
        resource_type="Sale",
        resource_id=sale.id,
        details=f"Processed sale for ${total_amount:.2f} ({len(sale_items)} items) via {sale_in.payment_method}."
    )

    return sale

def get_sales(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Sale).order_by(Sale.created_at.desc()).offset(skip).limit(limit).all()

def get_today_sales_summary(db: Session):
    # Get the start of today (UTC)
    now = datetime.now(timezone.utc)
    start_of_day = now.replace(hour=0, minute=0, second=0, microsecond=0)
    
    # Calculate total sales count and revenue
    result = db.query(
        func.count(Sale.id).label("count"),
        func.sum(Sale.total_amount).label("revenue")
    ).filter(Sale.created_at >= start_of_day).first()
    
    return {
        "sales_count": result.count or 0,
        "revenue": float(result.revenue or 0.0)
    }

def get_daily_report(db: Session, date_str: str = None):
    # If date_str is provided (format YYYY-MM-DD), parse it. Otherwise use today.
    if date_str:
        target_date = datetime.strptime(date_str, "%Y-%m-%d").replace(tzinfo=timezone.utc)
    else:
        target_date = datetime.now(timezone.utc)
        
    start_of_day = target_date.replace(hour=0, minute=0, second=0, microsecond=0)
    end_of_day = start_of_day + timedelta(days=1)
    
    # Get all sales for the day
    sales = db.query(Sale).filter(Sale.created_at >= start_of_day, Sale.created_at < end_of_day).all()
    
    total_revenue = sum(s.total_amount for s in sales)
    total_profit = 0.0
    by_payment_method = {}
    by_staff = {}
    by_product = {}
    
    for sale in sales:
        # Payment method grouping
        by_payment_method[sale.payment_method] = by_payment_method.get(sale.payment_method, 0) + sale.total_amount
        
        # Staff grouping
        staff_name = sale.cashier.username if sale.cashier else "Unknown"
        by_staff[staff_name] = by_staff.get(staff_name, 0) + sale.total_amount
        
        # Item processing
        for item in sale.items:
            # Calculate profit
            item_profit = (item.unit_price - item.unit_cost) * item.quantity
            total_profit += item_profit
            
            # Product grouping
            prod_name = item.inventory_item.name if item.inventory_item else "Unknown Item"
            if prod_name not in by_product:
                by_product[prod_name] = {"quantity": 0, "revenue": 0.0}
            by_product[prod_name]["quantity"] += item.quantity
            by_product[prod_name]["revenue"] += item.subtotal
            
    # Format for the response schema
    return {
        "date": start_of_day.strftime("%Y-%m-%d"),
        "total_revenue": total_revenue,
        "total_profit": total_profit,
        "by_payment_method": [{"method": k, "amount": v} for k, v in by_payment_method.items()],
        "by_staff": [{"staff_name": k, "amount": v} for k, v in by_staff.items()],
        "by_product": [{"product_name": k, "quantity": v["quantity"], "revenue": v["revenue"]} for k, v in by_product.items()]
    }
