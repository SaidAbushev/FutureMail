"""Capsule schemas."""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field

from app.models.capsule import CapsuleStatus


class CapsuleBase(BaseModel):
    """Base capsule schema."""
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1)
    recipient_email: EmailStr
    recipient_name: Optional[str] = None
    scheduled_at: datetime
    is_public: bool = False


class CapsuleCreate(CapsuleBase):
    """Schema for capsule creation."""
    pass


class CapsuleUpdate(BaseModel):
    """Schema for capsule update."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = Field(None, min_length=1)
    recipient_email: Optional[EmailStr] = None
    recipient_name: Optional[str] = None
    scheduled_at: Optional[datetime] = None
    is_public: Optional[bool] = None
    status: Optional[CapsuleStatus] = None


class CapsuleInDBBase(CapsuleBase):
    """Base schema for capsule in database."""
    id: int
    user_id: int
    status: CapsuleStatus
    created_at: datetime
    updated_at: datetime
    delivered_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Capsule(CapsuleInDBBase):
    """Schema for capsule response."""
    pass


class CapsuleWithUser(Capsule):
    """Schema for capsule with user info."""
    user_username: str
    user_email: str