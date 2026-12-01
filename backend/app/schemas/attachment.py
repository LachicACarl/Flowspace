from pydantic import BaseModel, Field
from app.schemas.common import DemoResponse

class AttachmentPresignRequest(BaseModel):
    filename: str = Field(min_length=1, max_length=255)
    content_type: str = Field(min_length=3, max_length=128)
    size: int = Field(gt=0, le=25_000_000)

class AttachmentPresignResponse(DemoResponse):
    attachment_id: str
    upload_url: str
    expires_in: int

class AttachmentResponse(DemoResponse):
    id: str
    filename: str
    content_type: str
    size: int
