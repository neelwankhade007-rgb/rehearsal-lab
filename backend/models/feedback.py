from pydantic import BaseModel, Field
from datetime import datetime



class FeedbackCreate(BaseModel):
    timestamp_seconds: float = Field(ge=0)
    comment: str = Field(min_length=1)


class FeedbackUpdate(FeedbackCreate):
    is_resolved: bool


class Feedback(FeedbackUpdate):
    id: int
    recording_id: int
    created_at: datetime


class FeedbackStatusUpdate(BaseModel):
    is_resolved: bool