from pydantic import BaseModel, Field
from app.schemas.common import DemoResponse
from app.schemas.user import UserResponse

Email = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", min_length=5, max_length=254)

class LoginRequest(BaseModel):
    email: str = Email
    password: str = Field(min_length=8, max_length=256)

class RegisterRequest(LoginRequest):
    name: str = Field(min_length=1, max_length=120)

class ForgotPasswordRequest(BaseModel):
    email: str = Email

class AuthResponse(DemoResponse):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class RegistrationResponse(DemoResponse):
    message: str
    user: UserResponse
