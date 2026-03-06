"""Capsule service."""

from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.capsule import Capsule, CapsuleState
from app.models.participant import CapsuleParticipant, InviteStatus, ParticipantRole
from app.models.message import CapsuleMessage
from app.models.deposit import PasswordDeposit
from app.models.secret_share import ParticipantSecretShare
from app.models.unlock import UnlockSubmission, UnlockStatus
from app.models.audit_log import AuditLog
from app.domain.capsule_state_machine import validate_transition
from app.schemas.capsule import CapsuleCreate, CapsuleUpdate
from app.services.base import CRUDBase


class CapsuleService(CRUDBase[Capsule, CapsuleCreate, CapsuleUpdate]):
    """Capsule service with domain logic."""

    async def create_capsule(
        self, db: AsyncSession, *, obj_in: CapsuleCreate, user_id: int
    ) -> Capsule:
        """Create a new capsule. Creator is automatically admin participant."""
        capsule = Capsule(
            title=obj_in.title,
            description=obj_in.description,
            created_by=user_id,
            admin_user_id=user_id,
            threshold_k=obj_in.threshold_k,
            participants_count=1,
            open_at=obj_in.open_at,
            open_at_enabled=obj_in.open_at_enabled,
            state=CapsuleState.INVITATION,
        )
        db.add(capsule)
        await db.flush()

        # Add creator as admin participant (auto-accepted)
        participant = CapsuleParticipant(
            capsule_id=capsule.id,
            user_id=user_id,
            role=ParticipantRole.ADMIN,
            invite_status=InviteStatus.ACCEPTED,
            joined_at=datetime.now(timezone.utc),
        )
        db.add(participant)

        await self._audit(db, capsule.id, user_id, "capsule_created")
        await db.commit()
        await db.refresh(capsule)
        return capsule

    async def get_user_capsules(
        self, db: AsyncSession, *, user_id: int, skip: int = 0, limit: int = 100
    ) -> List[Capsule]:
        """Get capsules where user is a participant."""
        result = await db.execute(
            select(Capsule)
            .join(CapsuleParticipant)
            .where(CapsuleParticipant.user_id == user_id)
            .where(CapsuleParticipant.removed_at.is_(None))
            .order_by(Capsule.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

    async def get_participant(
        self, db: AsyncSession, *, capsule_id: int, user_id: int
    ) -> Optional[CapsuleParticipant]:
        """Get participant record for user in capsule."""
        result = await db.execute(
            select(CapsuleParticipant)
            .where(CapsuleParticipant.capsule_id == capsule_id)
            .where(CapsuleParticipant.user_id == user_id)
            .where(CapsuleParticipant.removed_at.is_(None))
        )
        return result.scalar_one_or_none()

    async def get_participants(
        self, db: AsyncSession, *, capsule_id: int
    ) -> List[CapsuleParticipant]:
        """Get all active participants."""
        result = await db.execute(
            select(CapsuleParticipant)
            .where(CapsuleParticipant.capsule_id == capsule_id)
            .where(CapsuleParticipant.removed_at.is_(None))
        )
        return list(result.scalars().all())

    async def transition_state(
        self, db: AsyncSession, *, capsule: Capsule, target: CapsuleState, actor_id: int
    ) -> Capsule:
        """Transition capsule to a new state."""
        validate_transition(capsule.state, target)
        capsule.state = target
        capsule.version += 1
        if target == CapsuleState.OPENED:
            capsule.opened_at = datetime.now(timezone.utc)
        db.add(capsule)
        await self._audit(db, capsule.id, actor_id, f"state_transition_to_{target.value}")
        await db.commit()
        await db.refresh(capsule)
        return capsule

    async def get_messages(
        self, db: AsyncSession, *, capsule_id: int
    ) -> List[CapsuleMessage]:
        """Get all messages for a capsule."""
        result = await db.execute(
            select(CapsuleMessage).where(CapsuleMessage.capsule_id == capsule_id)
        )
        return list(result.scalars().all())

    async def get_deposits(
        self, db: AsyncSession, *, capsule_id: int
    ) -> List[PasswordDeposit]:
        """Get all deposits for a capsule."""
        result = await db.execute(
            select(PasswordDeposit).where(PasswordDeposit.capsule_id == capsule_id)
        )
        return list(result.scalars().all())

    async def get_valid_unlock_count(
        self, db: AsyncSession, *, capsule_id: int
    ) -> int:
        """Count valid unlock submissions."""
        result = await db.execute(
            select(UnlockSubmission)
            .where(UnlockSubmission.capsule_id == capsule_id)
            .where(UnlockSubmission.status == UnlockStatus.VALID)
        )
        return len(result.scalars().all())

    async def get_secret_shares(
        self, db: AsyncSession, *, capsule_id: int
    ) -> List[ParticipantSecretShare]:
        """Get all secret shares for a capsule."""
        result = await db.execute(
            select(ParticipantSecretShare)
            .where(ParticipantSecretShare.capsule_id == capsule_id)
        )
        return list(result.scalars().all())

    async def get_audit_logs(
        self, db: AsyncSession, *, capsule_id: int
    ) -> List[AuditLog]:
        """Get audit logs for a capsule."""
        result = await db.execute(
            select(AuditLog)
            .where(AuditLog.capsule_id == capsule_id)
            .order_by(AuditLog.created_at.desc())
        )
        return list(result.scalars().all())

    async def hard_delete(self, db: AsyncSession, *, capsule_id: int) -> None:
        """Permanently delete a capsule and all related data."""
        capsule = await db.get(Capsule, capsule_id)
        if capsule:
            await db.delete(capsule)
            await db.commit()

    async def _audit(
        self, db: AsyncSession, capsule_id: int, actor_id: int,
        action: str, payload: dict | None = None
    ) -> None:
        """Write an audit log entry."""
        log = AuditLog(
            capsule_id=capsule_id,
            actor_user_id=actor_id,
            action=action,
            payload=payload,
        )
        db.add(log)


capsule_service = CapsuleService(Capsule)