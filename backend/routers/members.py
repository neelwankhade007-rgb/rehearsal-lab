from fastapi import APIRouter, HTTPException
from models.member import Member, MemberCreate
from repositories.group import fetch_group
from repositories.member import (
    delete_member,
    fetch_all_members,
    fetch_member,
    insert_member,
    update_member,
)

router = APIRouter(prefix="/groups/{group_id}/members", tags=["Members"])


@router.post("")
def create_member(group_id: int, member: MemberCreate):
    if fetch_group(group_id) is None:
        raise HTTPException(status_code=404, detail="Group not found")

    member_id = insert_member(group_id, member.name, member.role)

    if member_id is None:
        raise HTTPException(status_code=500, detail="Failed to create member")

    return Member(id=member_id, group_id=group_id, name=member.name, role=member.role)


@router.get("")
def get_all_members(group_id: int):
    if fetch_group(group_id) is None:
        raise HTTPException(status_code=404, detail="Group not found")

    rows = fetch_all_members(group_id)

    return [
        Member(id=row[0], group_id=row[1], name=row[2], role=row[3]) for row in rows
    ]


@router.get("/{member_id}")
def get_member(group_id: int, member_id: int):
    row = fetch_member(group_id, member_id)

    if row is None:
        raise HTTPException(status_code=404, detail="Member not found")

    return Member(id=row[0], group_id=row[1], name=row[2], role=row[3])


@router.put("/{member_id}")
def edit_member(group_id: int, member_id: int, member: MemberCreate):
    affected_rows = update_member(group_id, member_id, member.name, member.role)

    if affected_rows == 0:
        raise HTTPException(status_code=404, detail="Member not found")

    return Member(id=member_id, group_id=group_id, name=member.name, role=member.role)


@router.delete("/{member_id}")
def remove_member(group_id: int, member_id: int):
    affected_rows = delete_member(group_id, member_id)

    if affected_rows == 0:
        raise HTTPException(status_code=404, detail="Member not found")

    return {"message": "Member deleted successfully"}
