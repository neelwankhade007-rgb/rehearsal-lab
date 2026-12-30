from fastapi import HTTPException
from models.recording import Recording
from repositories.recording import fetch_recording
from repositories.session import fetch_session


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
