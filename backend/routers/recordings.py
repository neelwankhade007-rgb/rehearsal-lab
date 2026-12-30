from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from repositories.recording import delete_recording, fetch_all_recordings
from repositories.session import fetch_session
from services.recording import (
    delete_recording_file,
    get_recording_file_path,
    save_recording_file,
)
from utils.validators import require_recording, row_to_recording

router = APIRouter(
    prefix="/groups/{group_id}/sessions/{session_id}/recordings",
    tags=["Recordings"],
)


@router.post("")
def upload_recordings(group_id: int, session_id: int, file: UploadFile = File(...)):
    if fetch_session(group_id, session_id) is None:
        raise HTTPException(404, "Session not found")

    return save_recording_file(session_id, file)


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

    file_path = get_recording_file_path(recording.stored_filename)

    return FileResponse(path=file_path, media_type=recording.content_type)


@router.delete("/{recording_id}")
def remove_recording(group_id: int, session_id: int, recording_id: int):
    recording = require_recording(group_id, session_id, recording_id)

    delete_recording(session_id, recording_id)

    delete_recording_file(recording.stored_filename)

    return {"message": "Recording deleted successfully"}
