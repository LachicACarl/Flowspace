from pydantic import BaseModel, EmailStr
class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    status: str
    created_at: str
class UserUpdate(BaseModel):
    name: str | None = None
    role: str | None = None
class UserStatusUpdate(BaseModel):
    status: str
