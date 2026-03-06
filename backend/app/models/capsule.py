"""Capsule model for time capsule."""

from datetime import datetime, timezone
import enum

from sqlalchemy import Boolean, Column, DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.db.database import Base


class CapsuleState(str, enum.Enum):
    """Capsule state enum (state machine)."""
    INVITATION = "invitation"
    MESSAGE_COLLECTION = "message_collection"
    DEPOSIT_COLLECTION = "deposit_collection"
    SEALED = "sealed"
    OPENED = "opened"
    CANCELLED = "cancelled"


class Capsule(Base):
    """Time capsule model."""

    __tablename__ = "capsules"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    admin_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    threshold_k = Column(Integer, nullable=False)
    participants_count = Column(Integer, nullable=False, default=0)

    open_at = Column(DateTime(timezone=True), nullable=True)
    open_at_enabled = Column(Boolean, default=False)

    state = Column(Enum(CapsuleState), default=CapsuleState.INVITATION, nullable=False)
    version = Column(Integer, default=1, nullable=False)

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    opened_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    creator = relationship("User", foreign_keys=[created_by])
    admin = relationship("User", foreign_keys=[admin_user_id])
    participants = relationship("CapsuleParticipant", back_populates="capsule", cascade="all, delete-orphan")
    messages = relationship("CapsuleMessage", back_populates="capsule", cascade="all, delete-orphan")
    secret_shares = relationship("ParticipantSecretShare", back_populates="capsule", cascade="all, delete-orphan")
    deposits = relationship("PasswordDeposit", back_populates="capsule", cascade="all, delete-orphan")
    unlock_submissions = relationship("UnlockSubmission", back_populates="capsule", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="capsule", cascade="all, delete-orphan")