from pydantic import BaseModel
from datetime import datetime
from enum import Enum


class SessionStatus(str, Enum):
    SCHEDULED = "scheduled"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class SessionCreate(BaseModel):
    title: str
    description: str
    scheduled_at: datetime


class SessionUpdate(SessionCreate):
    status: SessionStatus


class Session(SessionUpdate):
    id: int
    group_id: int
    created_at: datetime

