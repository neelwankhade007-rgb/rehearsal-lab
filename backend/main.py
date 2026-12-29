from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from database import insert_group, fetch_all_groups, fetch_group

app = FastAPI()


@app.get("/health")
def health():
    return {"status": "healthy"}


class GroupCreate(BaseModel):
    name: str
    description: str


class Group(BaseModel):
    id: int
    name: str
    description: str


@app.post("/groups")
def create_group(group: GroupCreate):
    group_id = insert_group(group.name, group.description)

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

