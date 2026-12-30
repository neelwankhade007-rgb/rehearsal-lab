from email.policy import HTTP
from re import S

from click import group
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from datetime import datetime
from enum import Enum
from database import delete_group, delete_member, delete_session, fetch_all_members, fetch_member, fetch_session, insert_group, fetch_all_groups, fetch_group, insert_member, insert_session, update_group, update_member, update_session

app = FastAPI()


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


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/groups")
def create_group(group: GroupCreate):
    group_id = insert_group(group.name, group.description)

    if group_id is None:
        raise HTTPException(
            status_code=500,
            detail="Failed to create group"
        )

    return Group(
        id=group_id, 
        name=group.name, 
        description=group.description
    )


@app.get("/groups")
def get_all_groups():
    rows = fetch_all_groups()

    return [
        Group(
            id=row[0],
            name=row[1],
            description=row[2]
        )
        for row in rows
    ]


@app.get("/groups/{group_id}")
def get_group(group_id: int):
    row = fetch_group(group_id)

    if row is None:
        raise HTTPException(
            status_code=404,
            detail="Group not found"
        )

    return Group(
        id=row[0],
        name=row[1],
        description=row[2]
    )

@app.put("/groups/{group_id}")
def edit_group(group_id: int, group: GroupCreate):
    affected_rows = update_group(
        group_id,
        group.name,
        group.description
    )

    if affected_rows == 0:
        raise HTTPException(
            status_code=404,
            detail="Group not found"
        )

    return Group(
        id=group_id,
        name=group.name,
        description=group.description
    )

@app.delete("/groups/{group_id}")
def remove_group(group_id: int):
    affected_rows = delete_group(
        group_id
    )

    if affected_rows == 0:
        raise HTTPException(
            status_code=404,
            detail="Group not found"
        )

    return {"message": "Group deleted successfully"}


@app.post("/groups/{group_id}/members")
def create_member(group_id: int, member: MemberCreate):

    if fetch_group(group_id) is None:
        raise HTTPException(
            status_code=404,
            detail="Group not found"
        )

    member_id = insert_member(
        group_id, member.name, member.role
    )

    if member_id is None:
        raise HTTPException(
            status_code=500,
            detail="Failed to create member"
        )

    return Member(
        id=member_id,
        group_id=group_id,
        name=member.name,
        role=member.role
    )


@app.get("/groups/{group_id}/members")
def get_all_members(group_id: int):
    if fetch_group(group_id) is None:
        raise HTTPException(
            status_code=404,
            detail="Group not found"
        )

    rows = fetch_all_members(group_id)

    return [
        Member(
            id=row[0],
            group_id=row[1],
            name=row[2],
            role=row[3]
        )
        for row in rows
    ]


@app.get("/groups/{group_id}/members/{member_id}")
def get_member(group_id: int, member_id: int):
    row = fetch_member(group_id, member_id)

    if row is None:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    return Member(
        id=row[0],
        group_id=row[1],
        name=row[2],
        role=row[3]
    )


@app.put("/groups/{group_id}/members/{member_id}")
def edit_member(group_id: int, member_id: int, member: MemberCreate):
    affected_rows = update_member(
        group_id, member_id, member.name, member.role
    )

    if affected_rows == 0:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    return Member(
        id=member_id,
        group_id=group_id,
        name=member.name,
        role=member.role
    )


@app.delete("/groups/{group_id}/members/{member_id}")
def remove_member(group_id: int, member_id: int):
    affected_rows = delete_member(group_id, member_id)

    if affected_rows == 0:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    return {"message": "Member deleted successfully"}


def row_to_session(row):
    return Session(
        id=row[0],
        group_id=row[1],
        title=row[2],
        description=row[3],
        scheduled_at=row[4],
        status=row[5],
        created_at=row[6]
    )


@app.post("/groups/{group_id}/sessions")
def create_session(group_id: int, session: SessionCreate):
    if fetch_group(group_id) is None:
        raise HTTPException(404, "Group not found")

    session_id = insert_session(
        group_id,
        session.title,
        session.description,
        session.scheduled_at.isoformat()
    )
    if session_id is None:
        raise HTTPException(500, "Failed to create session")

    row = fetch_session(group_id, session_id)

    return row_to_session(row)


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
        session.status.value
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