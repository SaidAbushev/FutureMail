"""Capsule endpoints."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import get_current_active_user
from app.db.database import get_db
from app.models.user import User as UserModel
from app.models.capsule import CapsuleStatus
from app.schemas.capsule import Capsule, CapsuleCreate, CapsuleUpdate
from app.services.capsule import capsule_service

router = APIRouter()


@router.post("/", response_model=Capsule)
async def create_capsule(
    capsule_in: CapsuleCreate,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    """Create a new time capsule."""
    capsule = await capsule_service.create_with_user(
        db, obj_in=capsule_in, user_id=current_user.id
    )
    return capsule


@router.get("/", response_model=List[Capsule])
async def read_capsules(
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: UserModel = Depends(get_current_active_user)
):
    """Get user's capsules."""
    capsules = await capsule_service.get_multi_by_user(
        db, user_id=current_user.id, skip=skip, limit=limit
    )
    return capsules


@router.get("/public", response_model=List[Capsule])
async def read_public_capsules(
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    """Get public capsules."""
    capsules = await capsule_service.get_public(db, skip=skip, limit=limit)
    return capsules


@router.get("/{capsule_id}", response_model=Capsule)
async def read_capsule(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    """Get capsule by ID."""
    capsule = await capsule_service.get(db, id=capsule_id)
    if not capsule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Capsule not found"
        )

    # Check access
    if capsule.user_id != current_user.id and not capsule.is_public:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )

    return capsule


@router.put("/{capsule_id}", response_model=Capsule)
async def update_capsule(
    capsule_id: int,
    capsule_in: CapsuleUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    """Update a capsule."""
    capsule = await capsule_service.get(db, id=capsule_id)
    if not capsule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Capsule not found"
        )

    # Check ownership
    if capsule.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )

    # Check if capsule is already delivered
    if capsule.status == CapsuleStatus.DELIVERED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot update delivered capsule"
        )

    capsule = await capsule_service.update(db, db_obj=capsule, obj_in=capsule_in)
    return capsule


@router.delete("/{capsule_id}")
async def delete_capsule(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    """Delete a capsule."""
    capsule = await capsule_service.get(db, id=capsule_id)
    if not capsule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Capsule not found"
        )

    # Check ownership
    if capsule.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )

    # Check if capsule is already delivered
    if capsule.status == CapsuleStatus.DELIVERED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete delivered capsule"
        )

    await capsule_service.remove(db, id=capsule_id)
    return {"detail": "Capsule deleted successfully"}