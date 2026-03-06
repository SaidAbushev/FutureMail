"""Capsule state machine — defines valid state transitions and guards."""

from fastapi import HTTPException, status

from app.models.capsule import CapsuleState

VALID_TRANSITIONS: dict[CapsuleState, list[CapsuleState]] = {
    CapsuleState.INVITATION: [CapsuleState.MESSAGE_COLLECTION, CapsuleState.CANCELLED],
    CapsuleState.MESSAGE_COLLECTION: [CapsuleState.INVITATION, CapsuleState.DEPOSIT_COLLECTION, CapsuleState.CANCELLED],
    CapsuleState.DEPOSIT_COLLECTION: [CapsuleState.SEALED, CapsuleState.CANCELLED],
    CapsuleState.SEALED: [CapsuleState.OPENED, CapsuleState.CANCELLED],
    CapsuleState.OPENED: [],
    CapsuleState.CANCELLED: [],
}


def validate_transition(current: CapsuleState, target: CapsuleState) -> None:
    """Validate that a state transition is allowed."""
    allowed = VALID_TRANSITIONS.get(current, [])
    if target not in allowed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot transition from {current.value} to {target.value}",
        )


def can_add_participants(state: CapsuleState) -> bool:
    return state == CapsuleState.INVITATION


def can_submit_message(state: CapsuleState) -> bool:
    return state == CapsuleState.MESSAGE_COLLECTION


def can_submit_deposit(state: CapsuleState) -> bool:
    return state == CapsuleState.DEPOSIT_COLLECTION


def can_submit_secret(state: CapsuleState) -> bool:
    return state == CapsuleState.SEALED


def can_open(state: CapsuleState) -> bool:
    return state == CapsuleState.SEALED
