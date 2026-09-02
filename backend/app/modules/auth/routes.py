import re
from datetime import timedelta
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from app.api import deps
from app.core import security
from app.core.config import settings
from app.modules.users.models import User, UserRole
from app.modules.audit.service import log_activity
from app.schemas.token import Token

router = APIRouter()

class RegisterRequest(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: Optional[UserRole] = UserRole.customer

def validate_password_strength(password: str) -> None:
    """Validate password against security policy."""
    if len(password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 8 characters long."
        )
    if not re.search(r'[A-Z]', password):
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least one uppercase letter (A-Z)."
        )
    if not re.search(r'[a-z]', password):
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least one lowercase letter (a-z)."
        )
    if not re.search(r'\d', password):
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least one number (0-9)."
        )
    if not re.search(r'[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\/`~]', password):
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least one special character (e.g. !@#$%^&*)."
        )

@router.post("/login/access-token", response_model=Token)
def login_access_token(
    db: Session = Depends(deps.get_db), form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """
    OAuth2 compatible token login, get an access token for future requests.
    """
    user = db.query(User).filter(User.username == form_data.username).first()
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    elif not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    # Log the successful login
    log_activity(
        db=db,
        user_id=user.id,
        action="User Login",
        resource_type="Auth",
        details="User logged in successfully"
    )
    
    return {
        "access_token": security.create_access_token(
            user.id, expires_delta=access_token_expires
        ),
        "token_type": "bearer",
    }

@router.post("/register", response_model=Token)
def register_user(
    *,
    db: Session = Depends(deps.get_db),
    reg_in: RegisterRequest,
) -> Any:
    """
    Register a new user / customer account.
    """
    validate_password_strength(reg_in.password)
    
    # Check if username exists
    existing_user = db.query(User).filter(User.username == reg_in.username).first()
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="A user with this username already exists."
        )
    
    # Check if email exists
    existing_email = db.query(User).filter(User.email == reg_in.email).first()
    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="A user with this email already exists."
        )
    
    # Safe role assignment: default to customer
    assigned_role = reg_in.role if reg_in.role in (UserRole.customer, UserRole.user) else UserRole.customer
    
    new_user = User(
        username=reg_in.username,
        email=reg_in.email,
        hashed_password=security.get_password_hash(reg_in.password),
        role=assigned_role,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Log registration
    log_activity(
        db=db,
        user_id=new_user.id,
        action="User Registration",
        resource_type="Auth",
        resource_id=new_user.id,
        details=f"User {new_user.username} registered an account"
    )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return {
        "access_token": security.create_access_token(
            new_user.id, expires_delta=access_token_expires
        ),
        "token_type": "bearer",
    }

