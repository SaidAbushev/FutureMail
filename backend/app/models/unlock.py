"""UnlockSubmission model."""

from datetime import datetime, timezone
import enum

from sqlalchemy import Column, DateTime, Enum, ForeignKey, Integer
from sqlalchemy.orm import relationship

from app.db.database import Base


class UnlockStatus(str, enum.Enum):
    """Unlock submission status."""
    VALID = "valid"
    INVALID = "invalid"
    DUPLICATE = "duplicate"


class UnlockSubmission(Base):
    """Unlock submission — attempt to submit a secret for capsule opening."""

    __tablename__ = "unlock_submissions"

    id = Column(Integer, primary_key=True, index=True)
    capsule_id = Column(Integer, ForeignKey("capsules.id"), nullable=False)
    participant_id = Column(Integer, ForeignKey("capsule_participants.id"), nullable=False)

    status = Column(Enum(UnlockStatus), nullable=False)

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    capsule = relationship("Capsule", back_populates="unlock_submissions")
    participant = relationship("CapsuleParticipant")
