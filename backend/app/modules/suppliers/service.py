from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.modules.suppliers.models import Supplier, PurchaseBatch
from app.modules.suppliers.schemas import SupplierCreate, SupplierUpdate, PurchaseBatchCreate
from app.modules.inventory.models import InventoryItem
from app.modules.audit.service import log_activity
from app.modules.users.models import User

def get_suppliers(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Supplier).order_by(Supplier.name).offset(skip).limit(limit).all()

def create_supplier(db: Session, supplier_in: SupplierCreate, current_user: User):
    supplier = Supplier(
        name=supplier_in.name,
        contact_info=supplier_in.contact_info
    )
    db.add(supplier)
    db.commit()
    db.refresh(supplier)
    
    log_activity(
        db=db, user_id=current_user.id, action="Create Supplier",
        resource_type="Supplier", resource_id=supplier.id, details=f"Created supplier '{supplier.name}'"
    )
    return supplier

def get_purchase_batches(db: Session, skip: int = 0, limit: int = 100):
    return db.query(PurchaseBatch).order_by(PurchaseBatch.created_at.desc()).offset(skip).limit(limit).all()

def create_purchase_batch(db: Session, batch_in: PurchaseBatchCreate, current_user: User):
    # Verify supplier
    supplier = db.query(Supplier).filter(Supplier.id == batch_in.supplier_id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
        
    # Verify inventory item
    inventory_item = db.query(InventoryItem).filter(InventoryItem.id == batch_in.inventory_item_id).first()
    if not inventory_item:
        raise HTTPException(status_code=404, detail="Inventory item not found")
        
    # Create batch
    batch = PurchaseBatch(
        supplier_id=batch_in.supplier_id,
        inventory_item_id=batch_in.inventory_item_id,
        quantity=batch_in.quantity,
        unit_cost=batch_in.unit_cost,
        reference_number=batch_in.reference_number
    )
    db.add(batch)
    
    # Calculate new weighted average cost
    current_qty = inventory_item.quantity
    current_cost = inventory_item.cost_price or 0.0
    new_qty = batch_in.quantity
    new_cost = batch_in.unit_cost

    if current_qty + new_qty > 0:
        new_avg_cost = ((current_qty * current_cost) + (new_qty * new_cost)) / (current_qty + new_qty)
        inventory_item.cost_price = round(new_avg_cost, 2)
    
    # Increase inventory stock automatically
    inventory_item.quantity += new_qty
    
    db.commit()
    db.refresh(batch)
    
    log_activity(
        db=db, user_id=current_user.id, action="Log Purchase Batch",
        resource_type="PurchaseBatch", resource_id=batch.id, 
        details=f"Logged delivery of {batch.quantity}x '{inventory_item.name}' from '{supplier.name}'"
    )
    return batch
