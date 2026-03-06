"""ParticipantSecretShare model."""

from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, Text
from sqlalchemy.orm import relationship

from app.db.database import Base


class ParticipantSecretShare(Base):
    """Encrypted secret share for Shamir's Secret Sharing."""

    __tablename__ = "participant_secret_shares"

    id = Column(Integer, primary_key=True, index=True)
    capsule_id = Column(Integer, ForeignKey("capsules.id"), nullable=False)
    participant_id = Column(Integer, ForeignKey("capsule_participants.id"), nullable=False)

    share_encrypted = Column(Text, nullable=False)
    salt = Column(Text, nullable=False)
    kdf_params = Column(Text, nullable=True)
    nonce = Column(Text, nullable=False)

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    locked_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    capsule = relationship("Capsule", back_populates="secret_shares")
    participant = relationship("CapsuleParticipant")
