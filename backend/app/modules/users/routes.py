from typing import Any

from fastapi import APIRouter, Depends, HTTPException
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session

from app.api import deps
from app.core.security import get_password_hash
from app.modules.users.models import User, UserRole
from app.modules.users.schemas import UserRead, UserCreate, UserUpdate
from app.modules.audit.service import log_activity

router = APIRouter()

@router.post("/", response_model=UserRead)
def create_user(
    *,
    db: Session = Depends(deps.get_db),
    user_in: UserCreate,
    current_user: User = Depends(deps.require_role([UserRole.admin]))
) -> Any:
    """
    Create new user. (Admin only)
    """
    user = db.query(User).filter(User.username == user_in.username).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this username already exists in the system.",
        )
    user_email = db.query(User).filter(User.email == user_in.email).first()
    if user_email:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system.",
        )
        
    user_obj = User(
        email=user_in.email,
        username=user_in.username,
        hashed_password=get_password_hash(user_in.password),
        role=user_in.role,
        is_active=user_in.is_active,
    )
    db.add(user_obj)
    db.commit()
    db.refresh(user_obj)
    
    # Log the user creation
    log_activity(
        db=db,
        user_id=current_user.id,
        action="Create User",
        resource_type="User",
        resource_id=user_obj.id,
        details=f"Created user {user_obj.username}"
    )
    
    return user_obj

@router.get("/me", response_model=UserRead)
def read_user_me(
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get current user.
    """
    return current_user

@router.get("/", response_model=list[UserRead])
def read_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.require_role([UserRole.admin]))
) -> Any:
    """
    Retrieve users. (Admin only)
    """
    users = db.query(User).offset(skip).limit(limit).all()
    return users

@router.put("/{user_id}", response_model=UserRead)
def update_user(
    *,
    db: Session = Depends(deps.get_db),
    user_id: int,
    user_in: UserUpdate,
    current_user: User = Depends(deps.require_role([UserRole.admin]))
) -> Any:
    """
    Update a user. (Admin only)
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if user_in.email is not None and user_in.email != user.email:
        # Check if email is already taken
        user_email = db.query(User).filter(User.email == user_in.email).first()
        if user_email:
            raise HTTPException(status_code=400, detail="User with this email already exists")
        user.email = user_in.email
        
    if user_in.username is not None and user_in.username != user.username:
        # Check if username is already taken
        user_username = db.query(User).filter(User.username == user_in.username).first()
        if user_username:
            raise HTTPException(status_code=400, detail="User with this username already exists")
        user.username = user_in.username
        
    if user_in.password is not None:
        user.hashed_password = get_password_hash(user_in.password)
        
    if user_in.role is not None:
        user.role = user_in.role
        
    if user_in.is_active is not None:
        user.is_active = user_in.is_active

    db.add(user)
    db.commit()
    db.refresh(user)
    
    log_activity(
        db=db,
        user_id=current_user.id,
        action="Update User",
        resource_type="User",
        resource_id=user.id,
        details=f"Updated user {user.username}"
    )
    
    return user

@router.delete("/{user_id}")
def delete_user(
    *,
    db: Session = Depends(deps.get_db),
    user_id: int,
    current_user: User = Depends(deps.require_role([UserRole.admin]))
) -> Any:
    """
    Delete a user. (Admin only)
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Prevent self-deletion
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Admins cannot delete themselves")
        
    db.delete(user)
    db.commit()
    
    log_activity(
        db=db,
        user_id=current_user.id,
        action="Delete User",
        resource_type="User",
        resource_id=user_id,
        details=f"Deleted user {user.username}"
    )
    
    return {"ok": True}
