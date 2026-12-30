from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from models.recording import Recording
from repositories.recording import (
    delete_recording,
    fetch_all_recordings,
    fetch_recording,
    insert_recording,
)
from repositories.session import fetch_session

router = APIRouter(
    prefix="/groups/{group_id}/sessions/{session_id}/recordings",
    tags=["Recordings"],
)

UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {".mp3", ".wav", ".ogg", ".flac", ".opus", ".aac"}

MAX_FILE_SIZE = 50 * 1024 * 1024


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


@router.post("")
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


@router.get("")
def get_all_recordings(group_id: int, session_id: int):
    if fetch_session(group_id, session_id) is None:
        raise HTTPException(404, "Session not found")

    rows = fetch_all_recordings(session_id)

    return [row_to_recording(row) for row in rows]


@router.get("/{recording_id}")
def get_recording(group_id: int, session_id: int, recording_id: int):
    return require_recording(group_id, session_id, recording_id)


@router.get("/{recording_id}/audio")
def play_recording(group_id: int, session_id: int, recording_id: int):
    recording = require_recording(group_id, session_id, recording_id)

    file_path = UPLOAD_DIR / recording.stored_filename

    if not file_path.is_file():
        raise HTTPException(404, "Audio not found")

    return FileResponse(path=file_path, media_type=recording.content_type)


@router.delete("/{recording_id}")
def remove_recording(group_id: int, session_id: int, recording_id: int):
    recording = require_recording(group_id, session_id, recording_id)

    file_path = UPLOAD_DIR / recording.stored_filename

    delete_recording(session_id, recording_id)

    file_path.unlink(missing_ok=True)

    return {"message": "Recording deleted successfully"}
