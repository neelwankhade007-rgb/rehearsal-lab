from pydantic import BaseModel
from datetime import datetime



class Recording(BaseModel):
    id: int
    session_id: int
    original_filename: str
    stored_filename: str
    file_size: int
    content_type: str
    uploaded_at: datetime