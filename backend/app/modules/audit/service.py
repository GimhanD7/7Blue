# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session
from app.modules.audit.models import ActivityLog

def log_activity(
    db: Session, 
    user_id: int, 
    action: str, 
    resource_type: str = None, 
    resource_id: str = None, 
    details: str = None
) -> ActivityLog:
    """
    Creates an activity log entry in the database.
    """
    log_entry = ActivityLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=str(resource_id) if resource_id else None,
        details=details
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)
    return log_entry
