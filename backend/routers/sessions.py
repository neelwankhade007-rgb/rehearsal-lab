from fastapi import APIRouter, HTTPException
from models.session import Session, SessionCreate, SessionUpdate
from repositories.group import fetch_group
from repositories.session import (
    delete_session,
    fetch_all_sessions,
    fetch_session,
    insert_session,
    update_session,
)

router = APIRouter(prefix="/groups/{group_id}/sessions", tags=["Sessions"])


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


@router.post("")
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


@router.get("")
def get_all_sessions(group_id: int):
    if fetch_group(group_id) is None:
        raise HTTPException(404, "Group not found")

    rows = fetch_all_sessions(group_id)

    return [row_to_session(row) for row in rows]


@router.get("/{session_id}")
def get_session(group_id: int, session_id: int):
    row = fetch_session(group_id, session_id)

    if row is None:
        raise HTTPException(404, "Session not found")

    return row_to_session(row)


@router.put("/{session_id}")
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


@router.delete("/{session_id}")
def remove_session(group_id: int, session_id: int):
    affected_rows = delete_session(group_id, session_id)

    if affected_rows == 0:
        raise HTTPException(404, "Session not found")

    return {"message": "Session deleted successfully"}
