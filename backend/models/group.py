from pydantic import BaseModel


class GroupCreate(BaseModel):
    name: str
    description: str


class Group(BaseModel):
    id: int
    name: str
    description: str