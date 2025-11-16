"""Capsule service."""

from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.capsule import Capsule, CapsuleStatus
from app.schemas.capsule import CapsuleCreate, CapsuleUpdate
from app.services.base import CRUDBase


class CapsuleService(CRUDBase[Capsule, CapsuleCreate, CapsuleUpdate]):
    """Capsule service with custom methods."""

    async def create_with_user(
        self, db: AsyncSession, *, obj_in: CapsuleCreate, user_id: int
    ) -> Capsule:
        """Create capsule for a specific user."""
        db_obj = Capsule(
            **obj_in.dict(),
            user_id=user_id,
            status=CapsuleStatus.SCHEDULED
        )
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def get_multi_by_user(
        self, db: AsyncSession, *, user_id: int, skip: int = 0, limit: int = 100
    ) -> List[Capsule]:
        """Get capsules by user."""
        result = await db.execute(
            select(Capsule)
            .where(Capsule.user_id == user_id)
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()

    async def get_public(
        self, db: AsyncSession, *, skip: int = 0, limit: int = 100
    ) -> List[Capsule]:
        """Get public capsules."""
        result = await db.execute(
            select(Capsule)
            .where(Capsule.is_public == True)
            .where(Capsule.status == CapsuleStatus.DELIVERED)
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()

    async def get_scheduled(
        self, db: AsyncSession
    ) -> List[Capsule]:
        """Get all scheduled capsules ready for delivery."""
        from datetime import datetime
        result = await db.execute(
            select(Capsule)
            .where(Capsule.status == CapsuleStatus.SCHEDULED)
            .where(Capsule.scheduled_at <= datetime.utcnow())
        )
        return result.scalars().all()

    async def mark_delivered(
        self, db: AsyncSession, *, capsule_id: int
    ) -> Optional[Capsule]:
        """Mark capsule as delivered."""
        from datetime import datetime
        capsule = await self.get(db, id=capsule_id)
        if capsule:
            capsule.status = CapsuleStatus.DELIVERED
            capsule.delivered_at = datetime.utcnow()
            db.add(capsule)
            await db.commit()
            await db.refresh(capsule)
        return capsule


capsule_service = CapsuleService(Capsule)