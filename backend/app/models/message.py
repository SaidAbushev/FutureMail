"""CapsuleMessage model."""

from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, LargeBinary, Text
from sqlalchemy.orm import relationship

from app.db.database import Base


class CapsuleMessage(Base):
    """Encrypted capsule message model."""

    __tablename__ = "capsule_messages"

    id = Column(Integer, primary_key=True, index=True)
    capsule_id = Column(Integer, ForeignKey("capsules.id"), nullable=False)
    participant_id = Column(Integer, ForeignKey("capsule_participants.id"), nullable=False)

    ciphertext = Column(Text, nullable=False)
    nonce = Column(Text, nullable=False)
    aad = Column(Text, nullable=True)

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    locked_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    capsule = relationship("Capsule", back_populates="messages")
    participant = relationship("CapsuleParticipant")
