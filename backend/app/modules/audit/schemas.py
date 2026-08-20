from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional

class ActivityLogBase(BaseModel):
    user_id: int
    action: str
    resource_type: Optional[str] = None
    resource_id: Optional[str] = None
    details: Optional[str] = None

class ActivityLogCreate(ActivityLogBase):
    pass

class ActivityLogRead(ActivityLogBase):
    id: int
    timestamp: datetime
    
    model_config = ConfigDict(from_attributes=True)

class ActivityLogWithUser(ActivityLogRead):
    username: Optional[str] = None # Will be populated if joined
    
    model_config = ConfigDict(from_attributes=True)
