from datetime import datetime
from enum import Enum
from pathlib import Path
from uuid import uuid4

from database import (
    delete_feedback,
    delete_group,
    delete_member,
    delete_recording,
    delete_session,
    fetch_all_feedback,
    fetch_all_groups,
    fetch_all_members,
    fetch_all_recordings,
    fetch_all_sessions,
    fetch_feedback,
    fetch_group,
    fetch_member,
    fetch_recording,
    fetch_session,
    insert_feedback,
    insert_group,
    insert_member,
    insert_recording,
    insert_session,
    update_feedback,
    update_feedback_status,
    update_group,
    update_member,
    update_session,
)
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

app = FastAPI()

UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {".mp3", ".wav", ".ogg", ".flac", ".opus", ".aac"}

MAX_FILE_SIZE = 50 * 1024 * 1024

FEEDBACK_ROUTE = (
    "/groups/{group_id}/sessions/{session_id}/recordings/{recording_id}/feedback"
)


# Models ------------------------


class GroupCreate(BaseModel):
    name: str
    description: str


class Group(BaseModel):
    id: int
    name: str
    description: str


class MemberCreate(BaseModel):
    name: str
    role: str


class Member(BaseModel):
    id: int
    group_id: int
    name: str
    role: str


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


class Recording(BaseModel):
    id: int
    session_id: int
    original_filename: str
    stored_filename: str
    file_size: int
    content_type: str
    uploaded_at: datetime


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


# --------------------------------------


@app.get("/health")
def health():
    return {"status": "healthy"}


# -----------------------------------------


@app.post("/groups")
def create_group(group: GroupCreate):
    group_id = insert_group(group.name, group.description)

    if group_id is None:
        raise HTTPException(status_code=500, detail="Failed to create group")

    return Group(id=group_id, name=group.name, description=group.description)


@app.get("/groups")
def get_all_groups():
    rows = fetch_all_groups()

    return [Group(id=row[0], name=row[1], description=row[2]) for row in rows]


@app.get("/groups/{group_id}")
def get_group(group_id: int):
    row = fetch_group(group_id)

    if row is None:
        raise HTTPException(status_code=404, detail="Group not found")

    return Group(id=row[0], name=row[1], description=row[2])


@app.put("/groups/{group_id}")
def edit_group(group_id: int, group: GroupCreate):
    affected_rows = update_group(group_id, group.name, group.description)

    if affected_rows == 0:
        raise HTTPException(status_code=404, detail="Group not found")

    return Group(id=group_id, name=group.name, description=group.description)


@app.delete("/groups/{group_id}")
def remove_group(group_id: int):
    affected_rows = delete_group(group_id)

    if affected_rows == 0:
        raise HTTPException(status_code=404, detail="Group not found")

    return {"message": "Group deleted successfully"}


# -----------------------------------------------------------


@app.post("/groups/{group_id}/members")
def create_member(group_id: int, member: MemberCreate):

    if fetch_group(group_id) is None:
        raise HTTPException(status_code=404, detail="Group not found")

    member_id = insert_member(group_id, member.name, member.role)

    if member_id is None:
        raise HTTPException(status_code=500, detail="Failed to create member")

    return Member(id=member_id, group_id=group_id, name=member.name, role=member.role)


@app.get("/groups/{group_id}/members")
def get_all_members(group_id: int):
    if fetch_group(group_id) is None:
        raise HTTPException(status_code=404, detail="Group not found")

    rows = fetch_all_members(group_id)

    return [
        Member(id=row[0], group_id=row[1], name=row[2], role=row[3]) for row in rows
    ]


@app.get("/groups/{group_id}/members/{member_id}")
def get_member(group_id: int, member_id: int):
    row = fetch_member(group_id, member_id)

    if row is None:
        raise HTTPException(status_code=404, detail="Member not found")

    return Member(id=row[0], group_id=row[1], name=row[2], role=row[3])


@app.put("/groups/{group_id}/members/{member_id}")
def edit_member(group_id: int, member_id: int, member: MemberCreate):
    affected_rows = update_member(group_id, member_id, member.name, member.role)

    if affected_rows == 0:
        raise HTTPException(status_code=404, detail="Member not found")

    return Member(id=member_id, group_id=group_id, name=member.name, role=member.role)


@app.delete("/groups/{group_id}/members/{member_id}")
def remove_member(group_id: int, member_id: int):
    affected_rows = delete_member(group_id, member_id)

    if affected_rows == 0:
        raise HTTPException(status_code=404, detail="Member not found")

    return {"message": "Member deleted successfully"}


# ----------------------------------------------------


def row_to_session(row):
    return Session(
        id=row[0],
        group_id=row[1],
        title=row[2],
        description=row[3],
        scheduled_at=row[4],
        status=row[5],
        created_at=row[6],
    )


# -----------------------------------------


@app.post("/groups/{group_id}/sessions")
def create_session(group_id: int, session: SessionCreate):
    if fetch_group(group_id) is None:
        raise HTTPException(404, "Group not found")

    session_id = insert_session(
        group_id, session.title, session.description, session.scheduled_at.isoformat()
    )
    if session_id is None:
        raise HTTPException(500, "Failed to create session")

    row = fetch_session(group_id, session_id)

    return row_to_session(row)


@app.get("/groups/{group_id}/sessions")
def get_all_sessions(group_id: int):
    if fetch_group(group_id) is None:
        raise HTTPException(404, "Group not found")

    rows = fetch_all_sessions(group_id)

    return [row_to_session(row) for row in rows]


@app.get("/groups/{group_id}/sessions/{session_id}")
def get_session(group_id: int, session_id: int):
    row = fetch_session(group_id, session_id)

    if row is None:
        raise HTTPException(404, "Session not found")

    return row_to_session(row)


@app.put("/groups/{group_id}/sessions/{session_id}")
def edit_session(group_id: int, session_id: int, session: SessionUpdate):
    affected_rows = update_session(
        group_id,
        session_id,
        session.title,
        session.description,
        session.scheduled_at.isoformat(),
        session.status.value,
    )

    if affected_rows == 0:
        raise HTTPException(404, "Session not found")

    return row_to_session(fetch_session(group_id, session_id))


@app.delete("/groups/{group_id}/sessions/{session_id}")
def remove_session(group_id: int, session_id: int):
    affected_rows = delete_session(group_id, session_id)

    if affected_rows == 0:
        raise HTTPException(404, "Session not found")

    return {"message": "Session deleted successfully"}


# ----------------------------------------------------


@app.post("/groups/{group_id}/sessions/{session_id}/recordings")
def upload_recordings(group_id: int, session_id: int, file: UploadFile = File(...)):
    if fetch_session(group_id, session_id) is None:
        raise HTTPException(404, "Session not found")

    original_filename = file.filename or "unknown"
    extension = Path(original_filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, "Unsupported file format")

    stored_filename = f"{uuid4()}{extension}"
    file_path = UPLOAD_DIR / stored_filename

    file_size = 0

    try:
        with file_path.open("wb") as destination:
            while chunk := file.file.read(1024 * 1024):
                file_size += len(chunk)

                if file_size > MAX_FILE_SIZE:
                    raise HTTPException(413, "File exceeds 50 MB")

                destination.write(chunk)

            if file_size == 0:
                raise HTTPException(400, "Empty file")

            recording_id = insert_recording(
                session_id,
                original_filename,
                stored_filename,
                file_size,
                file.content_type or "application/octet-stream",
            )

    except Exception:
        file_path.unlink(missing_ok=True)
        raise

    finally:
        file.file.close()

    return {
        "id": recording_id,
        "session_id": session_id,
        "filename": original_filename,
        "file_size": file_size,
        "message": "Recording uploaded successfully",
    }


def row_to_recording(row):
    return Recording(
        id=row[0],
        session_id=row[1],
        original_filename=row[2],
        stored_filename=row[3],
        file_size=row[4],
        content_type=row[5],
        uploaded_at=row[6],
    )


def require_recording(group_id, session_id, recording_id):
    if fetch_session(group_id, session_id) is None:
        raise HTTPException(404, "Session not found")

    row = fetch_recording(session_id, recording_id)

    if row is None:
        raise HTTPException(404, "Recording not found")

    return row_to_recording(row)


@app.get("/groups/{group_id}/sessions/{session_id}/recordings")
def get_all_recordings(group_id: int, session_id: int):
    if fetch_session(group_id, session_id) is None:
        raise HTTPException(404, "Session not found")

    rows = fetch_all_recordings(session_id)

    return [row_to_recording(row) for row in rows]


@app.get("/groups/{group_id}/sessions/{session_id}/recordings/{recording_id}")
def get_recording(group_id: int, session_id: int, recording_id: int):
    return require_recording(group_id, session_id, recording_id)


@app.get("/groups/{group_id}/sessions/{session_id}/recordings/{recording_id}/audio")
def play_recording(group_id: int, session_id: int, recording_id: int):
    recording = require_recording(group_id, session_id, recording_id)

    file_path = UPLOAD_DIR / recording.stored_filename

    if not file_path.is_file():
        raise HTTPException(404, "Audio not found")

    return FileResponse(path=file_path, media_type=recording.content_type)


@app.delete("/groups/{group_id}/sessions/{session_id}/recordings/{recording_id}")
def remove_recording(group_id: int, session_id: int, recording_id: int):
    recording = require_recording(group_id, session_id, recording_id)

    file_path = UPLOAD_DIR / recording.stored_filename

    delete_recording(session_id, recording_id)

    file_path.unlink(missing_ok=True)

    return {"message": "Recording deleted successfully"}


# -----------------------------------------------------------


def row_to_feedback(row):
    return Feedback(
        id=row[0],
        recording_id=row[1],
        timestamp_seconds=row[2],
        comment=row[3],
        is_resolved=bool(row[4]),
        created_at=row[5],
    )


@app.post(FEEDBACK_ROUTE)
def create_feedback(
    group_id: int, session_id: int, recording_id: int, feedback: FeedbackCreate
):
    require_recording(group_id, session_id, recording_id)

    feedback_id = insert_feedback(
        recording_id, feedback.timestamp_seconds, feedback.comment
    )

    if feedback_id is None:
        raise HTTPException(500, "Failed to create feedback")

    return row_to_feedback(fetch_feedback(recording_id, feedback_id))


@app.get(FEEDBACK_ROUTE)
def get_all_feedback(group_id: int, session_id: int, recording_id: int):

    require_recording(group_id, session_id, recording_id)

    rows = fetch_all_feedback(recording_id)

    return [row_to_feedback(row) for row in rows]


@app.get(FEEDBACK_ROUTE + "/{feedback_id}")
def get_feedback(group_id: int, session_id: int, recording_id: int, feedback_id: int):

    require_recording(group_id, session_id, recording_id)

    row = fetch_feedback(recording_id, feedback_id)

    if row is None:
        raise HTTPException(404, "Feedback not found")

    return row_to_feedback(row)


@app.put(FEEDBACK_ROUTE + "/{feedback_id}")
def edit_feedback(
    group_id: int,
    session_id: int,
    recording_id: int,
    feedback_id: int,
    feedback: FeedbackUpdate,
):

    require_recording(group_id, session_id, recording_id)

    affected_rows = update_feedback(
        recording_id,
        feedback_id,
        feedback.timestamp_seconds,
        feedback.comment,
        feedback.is_resolved,
    )

    if affected_rows == 0:
        raise HTTPException(404, "Feedback not found")

    return row_to_feedback(fetch_feedback(recording_id, feedback_id))


@app.delete(FEEDBACK_ROUTE + "/{feedback_id}")
def remove_feedback(
    group_id: int, session_id: int, recording_id: int, feedback_id: int
):

    require_recording(group_id, session_id, recording_id)

    affected_rows = delete_feedback(recording_id, feedback_id)

    if affected_rows == 0:
        raise HTTPException(404, "Feedback not found")

    return {"message": "Feedback deleted successfully"}


@app.patch(FEEDBACK_ROUTE + "/{feedback_id}/status")
def change_feedback(
    group_id: int,
    session_id: int,
    recording_id: int,
    feedback_id: int,
    feedback: FeedbackStatusUpdate,
):
    require_recording(group_id, session_id, recording_id)

    affected_rows = update_feedback_status(
        recording_id, feedback_id, feedback.is_resolved
    )

    if affected_rows == 0:
        raise HTTPException(404, "Feedback not found")

    return row_to_feedback(fetch_feedback(recording_id, feedback_id))
