from fastapi import APIRouter, HTTPException
from models.feedback import (
    Feedback,
    FeedbackCreate,
    FeedbackStatusUpdate,
    FeedbackUpdate,
)
from repositories.feedback import (
    delete_feedback,
    fetch_all_feedback,
    fetch_feedback,
    insert_feedback,
    update_feedback,
    update_feedback_status,
)
from routers.recordings import require_recording

router = APIRouter(
    prefix="/groups/{group_id}/sessions/{session_id}/recordings/{recording_id}/feedback",
    tags=["Feedback"],
)


def row_to_feedback(row):
    return Feedback(
        id=row[0],
        recording_id=row[1],
        timestamp_seconds=row[2],
        comment=row[3],
        is_resolved=bool(row[4]),
        created_at=row[5],
    )


@router.post("")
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


@router.get("")
def get_all_feedback(group_id: int, session_id: int, recording_id: int):
    require_recording(group_id, session_id, recording_id)

    rows = fetch_all_feedback(recording_id)

    return [row_to_feedback(row) for row in rows]


@router.get("/{feedback_id}")
def get_feedback(group_id: int, session_id: int, recording_id: int, feedback_id: int):
    require_recording(group_id, session_id, recording_id)

    row = fetch_feedback(recording_id, feedback_id)

    if row is None:
        raise HTTPException(404, "Feedback not found")

    return row_to_feedback(row)


@router.put("/{feedback_id}")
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


@router.delete("/{feedback_id}")
def remove_feedback(
    group_id: int, session_id: int, recording_id: int, feedback_id: int
):
    require_recording(group_id, session_id, recording_id)

    affected_rows = delete_feedback(recording_id, feedback_id)

    if affected_rows == 0:
        raise HTTPException(404, "Feedback not found")

    return {"message": "Feedback deleted successfully"}


@router.patch("/{feedback_id}/status")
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
