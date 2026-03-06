"""CapsuleParticipant model."""

from datetime import datetime, timezone
import enum

from sqlalchemy import Column, DateTime, Enum, ForeignKey, Integer
from sqlalchemy.orm import relationship

from app.db.database import Base


class InviteStatus(str, enum.Enum):
    """Invite status enum."""
    PENDING = "pending"
    ACCEPTED = "accepted"
    DECLINED = "declined"


class ParticipantRole(str, enum.Enum):
    """Participant role enum."""
    ADMIN = "admin"
    MEMBER = "member"


class CapsuleParticipant(Base):
    """Capsule participant model."""

    __tablename__ = "capsule_participants"

    id = Column(Integer, primary_key=True, index=True)
    capsule_id = Column(Integer, ForeignKey("capsules.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    role = Column(Enum(ParticipantRole), default=ParticipantRole.MEMBER, nullable=False)
    invite_status = Column(Enum(InviteStatus), default=InviteStatus.PENDING, nullable=False)
    joined_at = Column(DateTime(timezone=True), nullable=True)
    removed_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    capsule = relationship("Capsule", back_populates="participants")
    user = relationship("User")
