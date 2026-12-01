from typing import Literal
from pydantic import BaseModel, Field
from app.schemas.common import DemoResponse

UserRole = Literal["Super Admin", "Admin", "Editor", "Viewer"]
UserStatus = Literal["Active", "Inactive"]

class UserResponse(DemoResponse):
    id: str
    name: str
    email: str
    role: UserRole
    status: UserStatus
    created_at: str
    last_active: str | None = None

class UserUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    role: UserRole | None = None

class UserStatusUpdate(BaseModel):
    status: UserStatus
