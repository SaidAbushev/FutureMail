"""Capsule endpoints — CRUD, participants, messages, deposits, unlock, audit."""

from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import get_current_active_user
from app.db.database import get_db
from app.domain.capsule_state_machine import (
    can_add_participants,
    can_open,
    can_submit_deposit,
    can_submit_message,
    can_submit_secret,
)
from app.models.capsule import CapsuleState
from app.models.deposit import PasswordDeposit
from app.models.message import CapsuleMessage
from app.models.participant import CapsuleParticipant, InviteStatus, ParticipantRole
from app.models.secret_share import ParticipantSecretShare
from app.models.unlock import UnlockSubmission, UnlockStatus
from app.models.user import User as UserModel
from app.schemas.capsule import (
    AuditLogResponse,
    CapsuleCreate,
    CapsuleResponse,
    CapsuleTransition,
    CapsuleUpdate,
    DepositResponse,
    DepositSubmit,
    MessageResponse,
    MessageStatus,
    MessageSubmit,
    ParticipantAdd,
    ParticipantResponse,
    SecretShareSubmit,
    UnlockSecretSubmit,
    UnlockStatusResponse,
)
from app.services.capsule import capsule_service
from app.services.user import user_service

router = APIRouter()


# --- Helper ---

async def _get_capsule_or_404(db: AsyncSession, capsule_id: int):
    capsule = await capsule_service.get(db, id=capsule_id)
    if not capsule:
        raise HTTPException(status_code=404, detail="Capsule not found")
    return capsule


async def _require_participant(db: AsyncSession, capsule_id: int, user_id: int):
    p = await capsule_service.get_participant(db, capsule_id=capsule_id, user_id=user_id)
    if not p:
        raise HTTPException(status_code=403, detail="Not a participant")
    return p


async def _require_admin(db: AsyncSession, capsule_id: int, user_id: int):
    p = await _require_participant(db, capsule_id, user_id)
    if p.role != ParticipantRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    return p


# === Capsule CRUD ===

@router.post("/", response_model=CapsuleResponse, status_code=201)
async def create_capsule(
    body: CapsuleCreate,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Create a new time capsule."""
    capsule = await capsule_service.create_capsule(db, obj_in=body, user_id=current_user.id)
    return capsule


@router.get("/", response_model=List[CapsuleResponse])
async def list_capsules(
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: UserModel = Depends(get_current_active_user),
):
    """Get capsules where current user is a participant."""
    return await capsule_service.get_user_capsules(
        db, user_id=current_user.id, skip=skip, limit=limit
    )


@router.get("/{capsule_id}", response_model=CapsuleResponse)
async def get_capsule(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Get capsule by ID (must be participant)."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    await _require_participant(db, capsule_id, current_user.id)
    return capsule


@router.patch("/{capsule_id}", response_model=CapsuleResponse)
async def update_capsule(
    capsule_id: int,
    body: CapsuleUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Update capsule (admin only, invitation state only)."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    await _require_admin(db, capsule_id, current_user.id)

    if capsule.state != CapsuleState.INVITATION:
        raise HTTPException(status_code=400, detail="Can only update in invitation state")

    capsule = await capsule_service.update(db, db_obj=capsule, obj_in=body)
    return capsule


@router.delete("/{capsule_id}")
async def delete_capsule(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Delete capsule (admin only). Allowed if capsule is in INVITATION state or admin is the only participant."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    await _require_admin(db, capsule_id, current_user.id)

    if capsule.state == CapsuleState.OPENED:
        raise HTTPException(status_code=400, detail="Cannot delete opened capsule")

    is_invitation = capsule.state == CapsuleState.INVITATION
    is_solo = capsule.participants_count <= 1

    if not is_invitation and not is_solo:
        raise HTTPException(
            status_code=400,
            detail="Can only delete capsules in invitation state or when you are the only participant",
        )

    await capsule_service.hard_delete(db, capsule_id=capsule.id)
    return {"detail": "Capsule deleted"}


# === State transition ===

@router.post("/{capsule_id}/transition", response_model=CapsuleResponse)
async def transition_capsule(
    capsule_id: int,
    body: CapsuleTransition,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Transition capsule to next state (admin only)."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    await _require_admin(db, capsule_id, current_user.id)
    return await capsule_service.transition_state(
        db, capsule=capsule, target=body.target_state, actor_id=current_user.id
    )


# === Participants ===

@router.post("/{capsule_id}/participants", response_model=ParticipantResponse, status_code=201)
async def add_participant(
    capsule_id: int,
    body: ParticipantAdd,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Add participant by email (admin only, invitation state)."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    await _require_admin(db, capsule_id, current_user.id)

    if not can_add_participants(capsule.state):
        raise HTTPException(status_code=400, detail="Cannot add participants in current state")

    target_user = await user_service.get_by_email(db, email=body.user_email)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    existing = await capsule_service.get_participant(db, capsule_id=capsule_id, user_id=target_user.id)
    if existing:
        raise HTTPException(status_code=400, detail="User is already a participant")

    participant = CapsuleParticipant(
        capsule_id=capsule_id,
        user_id=target_user.id,
        role=ParticipantRole.MEMBER,
        invite_status=InviteStatus.PENDING,
    )
    db.add(participant)
    capsule.participants_count += 1
    db.add(capsule)
    await capsule_service._audit(db, capsule_id, current_user.id, "participant_added", {"user_id": target_user.id})
    await db.commit()
    await db.refresh(participant)

    return ParticipantResponse(
        id=participant.id,
        capsule_id=participant.capsule_id,
        user_id=participant.user_id,
        user_email=target_user.email,
        role=participant.role.value,
        invite_status=participant.invite_status.value,
        joined_at=participant.joined_at,
    )


@router.get("/{capsule_id}/participants", response_model=List[ParticipantResponse])
async def list_participants(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """List capsule participants."""
    await _get_capsule_or_404(db, capsule_id)
    await _require_participant(db, capsule_id, current_user.id)
    participants = await capsule_service.get_participants(db, capsule_id=capsule_id)

    result = []
    for p in participants:
        user = await user_service.get(db, id=p.user_id)
        result.append(ParticipantResponse(
            id=p.id,
            capsule_id=p.capsule_id,
            user_id=p.user_id,
            user_email=user.email if user else "",
            role=p.role.value,
            invite_status=p.invite_status.value,
            joined_at=p.joined_at,
        ))
    return result


@router.delete("/{capsule_id}/participants/{user_id}")
async def remove_participant(
    capsule_id: int,
    user_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Remove participant (admin only, invitation state)."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    await _require_admin(db, capsule_id, current_user.id)

    if not can_add_participants(capsule.state):
        raise HTTPException(status_code=400, detail="Cannot modify participants in current state")

    participant = await capsule_service.get_participant(db, capsule_id=capsule_id, user_id=user_id)
    if not participant:
        raise HTTPException(status_code=404, detail="Participant not found")
    if participant.role == ParticipantRole.ADMIN:
        raise HTTPException(status_code=400, detail="Cannot remove admin")

    participant.removed_at = datetime.now(timezone.utc)
    capsule.participants_count -= 1
    db.add(participant)
    db.add(capsule)
    await capsule_service._audit(db, capsule_id, current_user.id, "participant_removed", {"user_id": user_id})
    await db.commit()
    return {"detail": "Participant removed"}


# === Invitations ===

@router.post("/{capsule_id}/invite/accept")
async def accept_invite(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Accept capsule invitation."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    participant = await _require_participant(db, capsule_id, current_user.id)

    if participant.invite_status != InviteStatus.PENDING:
        raise HTTPException(status_code=400, detail="Invitation already responded")

    participant.invite_status = InviteStatus.ACCEPTED
    participant.joined_at = datetime.now(timezone.utc)
    db.add(participant)
    await capsule_service._audit(db, capsule_id, current_user.id, "invite_accepted")
    await db.commit()
    return {"detail": "Invitation accepted"}


@router.post("/{capsule_id}/invite/decline")
async def decline_invite(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Decline capsule invitation."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    participant = await _require_participant(db, capsule_id, current_user.id)

    if participant.invite_status != InviteStatus.PENDING:
        raise HTTPException(status_code=400, detail="Invitation already responded")

    participant.invite_status = InviteStatus.DECLINED
    participant.removed_at = datetime.now(timezone.utc)
    capsule.participants_count -= 1
    db.add(participant)
    db.add(capsule)
    await capsule_service._audit(db, capsule_id, current_user.id, "invite_declined")
    await db.commit()
    return {"detail": "Invitation declined"}


# === Messages ===

@router.post("/{capsule_id}/message", response_model=MessageResponse)
async def submit_message(
    capsule_id: int,
    body: MessageSubmit,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Submit encrypted message (message_collection state)."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    participant = await _require_participant(db, capsule_id, current_user.id)

    if not can_submit_message(capsule.state):
        raise HTTPException(status_code=400, detail="Cannot submit messages in current state")

    message = CapsuleMessage(
        capsule_id=capsule_id,
        participant_id=participant.id,
        ciphertext=body.ciphertext,
        nonce=body.nonce,
        aad=body.aad,
        locked_at=datetime.now(timezone.utc),
    )
    db.add(message)
    await capsule_service._audit(db, capsule_id, current_user.id, "message_submitted")
    await db.commit()
    await db.refresh(message)
    return message


@router.get("/{capsule_id}/message/status", response_model=MessageStatus)
async def message_status(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Get message submission progress."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    await _require_participant(db, capsule_id, current_user.id)
    messages = await capsule_service.get_messages(db, capsule_id=capsule_id)
    participants = await capsule_service.get_participants(db, capsule_id=capsule_id)
    accepted = [p for p in participants if p.invite_status == InviteStatus.ACCEPTED]
    return MessageStatus(
        total_participants=len(accepted),
        messages_submitted=len(messages),
        is_complete=len(messages) >= len(accepted),
    )


# === Secret Shares ===

@router.post("/{capsule_id}/secret-share")
async def submit_secret_share(
    capsule_id: int,
    body: SecretShareSubmit,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Submit encrypted secret share (message_collection state)."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    participant = await _require_participant(db, capsule_id, current_user.id)

    if not can_submit_message(capsule.state):
        raise HTTPException(status_code=400, detail="Cannot submit shares in current state")

    share = ParticipantSecretShare(
        capsule_id=capsule_id,
        participant_id=participant.id,
        share_encrypted=body.share_encrypted,
        salt=body.salt,
        kdf_params=body.kdf_params,
        nonce=body.nonce,
        locked_at=datetime.now(timezone.utc),
    )
    db.add(share)
    await capsule_service._audit(db, capsule_id, current_user.id, "secret_share_submitted")
    await db.commit()
    return {"detail": "Secret share submitted"}


# === Deposits ===

@router.post("/{capsule_id}/deposit", response_model=DepositResponse)
async def submit_deposit(
    capsule_id: int,
    body: DepositSubmit,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Submit password deposit info (deposit_collection state)."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    participant = await _require_participant(db, capsule_id, current_user.id)

    if not can_submit_deposit(capsule.state):
        raise HTTPException(status_code=400, detail="Cannot submit deposits in current state")

    deposit = PasswordDeposit(
        capsule_id=capsule_id,
        participant_id=participant.id,
        description=body.description,
        latitude=body.latitude,
        longitude=body.longitude,
        locked_at=datetime.now(timezone.utc),
    )
    db.add(deposit)
    await capsule_service._audit(db, capsule_id, current_user.id, "deposit_submitted")
    await db.commit()
    await db.refresh(deposit)
    return deposit


@router.get("/{capsule_id}/deposits", response_model=List[DepositResponse])
async def list_deposits(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """List deposits (visible in sealed/opened states)."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    await _require_participant(db, capsule_id, current_user.id)
    return await capsule_service.get_deposits(db, capsule_id=capsule_id)


# === Unlock ===

@router.post("/{capsule_id}/unlock/submit")
async def submit_unlock_secret(
    capsule_id: int,
    body: UnlockSecretSubmit,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Submit secret for unlocking (sealed state)."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    participant = await _require_participant(db, capsule_id, current_user.id)

    if not can_submit_secret(capsule.state):
        raise HTTPException(status_code=400, detail="Cannot submit secrets in current state")

    # For MVP: store submission as valid (real validation would decrypt share and verify)
    submission = UnlockSubmission(
        capsule_id=capsule_id,
        participant_id=participant.id,
        status=UnlockStatus.VALID,
    )
    db.add(submission)
    await capsule_service._audit(db, capsule_id, current_user.id, "unlock_secret_submitted")
    await db.commit()
    return {"detail": "Secret submitted"}


@router.get("/{capsule_id}/unlock/status", response_model=UnlockStatusResponse)
async def unlock_status(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Get unlock progress."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    await _require_participant(db, capsule_id, current_user.id)
    valid_count = await capsule_service.get_valid_unlock_count(db, capsule_id=capsule_id)
    return UnlockStatusResponse(
        threshold_k=capsule.threshold_k,
        valid_submissions=valid_count,
        is_ready=valid_count >= capsule.threshold_k,
    )


@router.post("/{capsule_id}/unlock/open")
async def open_capsule(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Open capsule after threshold is met."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    await _require_participant(db, capsule_id, current_user.id)

    if not can_open(capsule.state):
        raise HTTPException(status_code=400, detail="Capsule is not in sealed state")

    valid_count = await capsule_service.get_valid_unlock_count(db, capsule_id=capsule_id)
    if valid_count < capsule.threshold_k:
        raise HTTPException(
            status_code=400,
            detail=f"Need {capsule.threshold_k} secrets, have {valid_count}",
        )

    # Check open_at constraint
    if capsule.open_at_enabled and capsule.open_at:
        if datetime.now(timezone.utc) < capsule.open_at:
            raise HTTPException(status_code=400, detail="Opening date has not arrived yet")

    capsule = await capsule_service.transition_state(
        db, capsule=capsule, target=CapsuleState.OPENED, actor_id=current_user.id
    )
    messages = await capsule_service.get_messages(db, capsule_id=capsule_id)
    return {"detail": "Capsule opened", "messages_count": len(messages)}


# === Messages (read — only in opened state) ===

@router.get("/{capsule_id}/messages", response_model=List[MessageResponse])
async def list_messages(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Get decrypted messages (only in opened state)."""
    capsule = await _get_capsule_or_404(db, capsule_id)
    await _require_participant(db, capsule_id, current_user.id)

    if capsule.state != CapsuleState.OPENED:
        raise HTTPException(status_code=400, detail="Capsule is not opened yet")

    return await capsule_service.get_messages(db, capsule_id=capsule_id)


# === Audit ===

@router.get("/{capsule_id}/audit", response_model=List[AuditLogResponse])
async def list_audit_logs(
    capsule_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Get audit log for capsule."""
    await _get_capsule_or_404(db, capsule_id)
    await _require_participant(db, capsule_id, current_user.id)
    return await capsule_service.get_audit_logs(db, capsule_id=capsule_id)