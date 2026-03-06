"""PasswordDeposit model."""

from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, Text
from sqlalchemy.orm import relationship

from app.db.database import Base


class PasswordDeposit(Base):
    """Password deposit — where participant stores their secret."""

    __tablename__ = "password_deposits"

    id = Column(Integer, primary_key=True, index=True)
    capsule_id = Column(Integer, ForeignKey("capsules.id"), nullable=False)
    participant_id = Column(Integer, ForeignKey("capsule_participants.id"), nullable=False)

    description = Column(Text, nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    locked_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    capsule = relationship("Capsule", back_populates="deposits")
    participant = relationship("CapsuleParticipant")
