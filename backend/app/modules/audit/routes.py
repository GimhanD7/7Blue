from typing import Any, List, Optional
from fastapi import APIRouter, Depends, Query
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session
# pyrefly: ignore [missing-import]
from sqlalchemy import desc

from app.api import deps
from app.modules.users.models import User, UserRole
from app.modules.audit.models import ActivityLog
from app.modules.audit.schemas import ActivityLogWithUser

router = APIRouter()

# Sets up a specific web address (like a door) to request audit logs
@router.get("/", response_model=List[ActivityLogWithUser])
def read_audit_logs(
    # Grabs the key to the main database to look up records
    db: Session = Depends(deps.get_db),
    # Pagination: Skips the first X records so we don't load everything at once
    skip: int = Query(0, description="Skip N records"),
    # Pagination: Limits how many records we show at a single time
    limit: int = Query(100, description="Limit to N records"),
    # Filter: "Only show me logs for Employee ID #5"
    user_id: Optional[int] = Query(None, description="Filter by user ID"),
    # Filter: "Only show me logs where someone 'deleted' something"
    action: Optional[str] = Query(None, description="Filter by action"),
    # VIP Check: Strictly requires the person asking to be an "Admin". Regular users are blocked here.
    current_user: User = Depends(deps.require_role([UserRole.admin]))
) -> Any:
    """
    Retrieve audit logs. (Admin only)
    """
    # Goes to the database to find the logs, and joins it with the User table to get their real username
    query = db.query(ActivityLog, User.username).join(User, ActivityLog.user_id == User.id)
    
    # If the admin asked for a specific user ID, filter the records
    if user_id is not None:
        query = query.filter(ActivityLog.user_id == user_id)
    
    # If the admin asked for a specific action (like "create" or "delete"), filter the records
    if action is not None:
        query = query.filter(ActivityLog.action.ilike(f"%{action}%"))
        
    # Sorts the records so the newest actions are at the top (descending order by time), then applies skip/limit
    query = query.order_by(desc(ActivityLog.timestamp)).offset(skip).limit(limit)
    
    # Actually fetches the records from the database
    results = query.all()
    
    # Takes the messy raw records from the database and types them up into a neat, organized list for the web browser
    logs = []
    for log, username in results:
        log_dict = {
            "id": log.id,
            "user_id": log.user_id,
            "action": log.action,
            "resource_type": log.resource_type,
            "resource_id": log.resource_id,
            "details": log.details,
            "timestamp": log.timestamp,
            "username": username
        }
        logs.append(log_dict)
        
    # Hands the clean, organized list of logs back to the Admin
    return logs
