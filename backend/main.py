from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from database import delete_group, delete_member, fetch_all_members, fetch_member, insert_group, fetch_all_groups, fetch_group, insert_member, update_group, update_member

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
