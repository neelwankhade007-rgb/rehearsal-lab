from pathlib import Path
from uuid import uuid4

from fastapi import HTTPException, UploadFile
from repositories.recording import insert_recording

UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {".mp3", ".wav", ".ogg", ".flac", ".opus", ".aac"}

MAX_FILE_SIZE = 50 * 1024 * 1024


def save_recording_file(session_id: int, file: UploadFile):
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


def get_recording_file_path(stored_filename: str) -> Path:
    file_path = UPLOAD_DIR / stored_filename

    if not file_path.is_file():
        raise HTTPException(404, "Audio not found")

    return file_path


def delete_recording_file(stored_filename: str) -> None:
    file_path = UPLOAD_DIR / stored_filename
    file_path.unlink(missing_ok=True)
