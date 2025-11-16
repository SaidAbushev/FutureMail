"""Capsule model for time capsule messages."""

from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
import enum

from app.db.database import Base


class CapsuleStatus(str, enum.Enum):
    """Capsule status enum."""
    DRAFT = "draft"
    SCHEDULED = "scheduled"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"


class Capsule(Base):
    """Time capsule model."""

    __tablename__ = "capsules"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    recipient_email = Column(String, nullable=False)
    recipient_name = Column(String(100))
    scheduled_at = Column(DateTime, nullable=False)
    delivered_at = Column(DateTime, nullable=True)
    status = Column(Enum(CapsuleStatus), default=CapsuleStatus.DRAFT, nullable=False)
    is_public = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="capsules")
    attachments = relationship("Attachment", back_populates="capsule", cascade="all, delete-orphan")