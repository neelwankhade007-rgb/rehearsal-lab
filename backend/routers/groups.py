from fastapi import APIRouter, HTTPException
from models.group import Group, GroupCreate
from repositories.group import (
    delete_group,
    fetch_all_groups,
    fetch_group,
    insert_group,
    update_group,
)

router = APIRouter(prefix="/groups", tags=["Groups"])


@router.post("")
def create_group(group: GroupCreate):
    group_id = insert_group(group.name, group.description)

    if group_id is None:
        raise HTTPException(status_code=500, detail="Failed to create group")

    return Group(id=group_id, name=group.name, description=group.description)


@router.get("")
def get_all_groups():
    rows = fetch_all_groups()

    return [Group(id=row[0], name=row[1], description=row[2]) for row in rows]


@router.get("/{group_id}")
def get_group(group_id: int):
    row = fetch_group(group_id)

    if row is None:
        raise HTTPException(status_code=404, detail="Group not found")

    return Group(id=row[0], name=row[1], description=row[2])


@router.put("/{group_id}")
def edit_group(group_id: int, group: GroupCreate):
    affected_rows = update_group(group_id, group.name, group.description)

    if affected_rows == 0:
        raise HTTPException(status_code=404, detail="Group not found")

    return Group(id=group_id, name=group.name, description=group.description)


@router.delete("/{group_id}")
def remove_group(group_id: int):
    affected_rows = delete_group(group_id)

    if affected_rows == 0:
        raise HTTPException(status_code=404, detail="Group not found")

    return {"message": "Group deleted successfully"}
