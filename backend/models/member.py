from pydantic import BaseModel


class MemberCreate(BaseModel):
    name: str
    role: str


class Member(BaseModel):
    id: int
    group_id: int
    name: str
    role: str