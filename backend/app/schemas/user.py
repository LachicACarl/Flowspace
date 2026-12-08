from typing import Literal
from pydantic import BaseModel, Field

UserRole = Literal["owner", "admin", "editor", "viewer"]
UserStatus = Literal["active", "inactive"]

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: UserRole
    status: UserStatus
    created_at: str
    last_active: str | None = None

class UserUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)

class UserStatusUpdate(BaseModel):
    status: UserStatus
