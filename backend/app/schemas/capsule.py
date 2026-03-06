"""Capsule schemas."""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field

from app.models.capsule import CapsuleState


class CapsuleCreate(BaseModel):
    """Schema for capsule creation."""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    threshold_k: int = Field(..., ge=2)
    open_at: Optional[datetime] = None
    open_at_enabled: bool = False


class CapsuleUpdate(BaseModel):
    """Schema for capsule update."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    threshold_k: Optional[int] = Field(None, ge=2)
    open_at: Optional[datetime] = None
    open_at_enabled: Optional[bool] = None


class CapsuleResponse(BaseModel):
    """Schema for capsule response."""
    id: int
    title: str
    description: Optional[str]
    created_by: int
    admin_user_id: int
    threshold_k: int
    participants_count: int
    open_at: Optional[datetime]
    open_at_enabled: bool
    state: CapsuleState
    version: int
    created_at: datetime
    updated_at: datetime
    opened_at: Optional[datetime]

    model_config = {"from_attributes": True}


class CapsuleTransition(BaseModel):
    """Schema for state transition request."""
    target_state: CapsuleState


# --- Participant schemas ---

class ParticipantAdd(BaseModel):
    """Add participant to capsule."""
    user_email: EmailStr


class ParticipantResponse(BaseModel):
    """Participant response."""
    id: int
    capsule_id: int
    user_id: int
    user_email: str
    role: str
    invite_status: str
    joined_at: Optional[datetime]

    model_config = {"from_attributes": True}


# --- Message schemas ---

class MessageSubmit(BaseModel):
    """Submit encrypted message."""
    ciphertext: str
    nonce: str
    aad: Optional[str] = None


class MessageResponse(BaseModel):
    """Message response."""
    id: int
    capsule_id: int
    participant_id: int
    ciphertext: str
    nonce: str
    aad: Optional[str]
    created_at: datetime
    locked_at: Optional[datetime]

    model_config = {"from_attributes": True}


class MessageStatus(BaseModel):
    """Message submission status for capsule."""
    total_participants: int
    messages_submitted: int
    is_complete: bool


# --- Secret Share schemas ---

class SecretShareSubmit(BaseModel):
    """Submit encrypted secret share."""
    share_encrypted: str
    salt: str
    kdf_params: Optional[str] = None
    nonce: str


# --- Deposit schemas ---

class DepositSubmit(BaseModel):
    """Submit password deposit info."""
    description: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class DepositResponse(BaseModel):
    """Deposit response."""
    id: int
    capsule_id: int
    participant_id: int
    description: Optional[str]
    latitude: Optional[float]
    longitude: Optional[float]
    locked_at: Optional[datetime]

    model_config = {"from_attributes": True}


# --- Unlock schemas ---

class UnlockSecretSubmit(BaseModel):
    """Submit secret for unlocking."""
    capsule_secret: str


class UnlockStatusResponse(BaseModel):
    """Unlock progress status."""
    threshold_k: int
    valid_submissions: int
    is_ready: bool


class UnlockResult(BaseModel):
    """Result of capsule opening."""
    success: bool
    messages: Optional[List[MessageResponse]] = None


# --- Audit schemas ---

class AuditLogResponse(BaseModel):
    """Audit log entry."""
    id: int
    capsule_id: int
    actor_user_id: int
    action: str
    payload: Optional[dict]
    created_at: datetime

    model_config = {"from_attributes": True}