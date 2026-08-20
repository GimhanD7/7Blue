from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.modules.customers.models import Customer
from app.modules.customers.schemas import CustomerCreate, CustomerUpdate
from app.modules.audit.service import log_activity
from app.modules.users.models import User

def get_customers(db: Session, skip: int = 0, limit: int = 100):
    customers = db.query(Customer).order_by(Customer.name).offset(skip).limit(limit).all()
    # Augment with tracking data
    for c in customers:
        c.total_orders = len(c.sales)
        c.total_spent = sum(sale.total_amount for sale in c.sales)
    return customers

def get_customer(db: Session, customer_id: int):
    return db.query(Customer).filter(Customer.id == customer_id).first()

def create_customer(db: Session, customer_in: CustomerCreate, current_user: User):
    if customer_in.phone:
        existing_phone = db.query(Customer).filter(Customer.phone == customer_in.phone).first()
        if existing_phone:
            raise HTTPException(status_code=400, detail="A customer with this phone number already exists.")
            
    if customer_in.email:
        existing_email = db.query(Customer).filter(Customer.email == customer_in.email).first()
        if existing_email:
            raise HTTPException(status_code=400, detail="A customer with this email address already exists.")

    customer = Customer(
        name=customer_in.name,
        phone=customer_in.phone,
        email=customer_in.email
    )
    db.add(customer)
    db.commit()
    db.refresh(customer)
    
    log_activity(
        db=db,
        user_id=current_user.id,
        action="Create Customer",
        resource_type="Customer",
        resource_id=customer.id,
        details=f"Created customer '{customer.name}'"
    )
    return customer

def update_customer(db: Session, customer_id: int, customer_in: CustomerUpdate, current_user: User):
    customer = get_customer(db, customer_id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
        
    if customer_in.phone and customer_in.phone != customer.phone:
        existing_phone = db.query(Customer).filter(Customer.phone == customer_in.phone).first()
        if existing_phone:
            raise HTTPException(status_code=400, detail="A customer with this phone number already exists.")
            
    if customer_in.email and customer_in.email != customer.email:
        existing_email = db.query(Customer).filter(Customer.email == customer_in.email).first()
        if existing_email:
            raise HTTPException(status_code=400, detail="A customer with this email address already exists.")
            
    update_data = customer_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(customer, field, value)
        
    db.commit()
    db.refresh(customer)
    
    log_activity(
        db=db,
        user_id=current_user.id,
        action="Update Customer",
        resource_type="Customer",
        resource_id=customer.id,
        details=f"Updated details for customer '{customer.name}'"
    )
    return customer
