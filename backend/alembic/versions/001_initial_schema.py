"""Initial schema for Time Capsule.

Revision ID: 001_initial
Revises: None
Create Date: 2026-03-06

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = '001_initial'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

# Enum types
capsule_state = sa.Enum(
    'invitation', 'message_collection', 'deposit_collection',
    'sealed', 'opened', 'cancelled',
    name='capsulestate',
)
invite_status = sa.Enum('pending', 'accepted', 'declined', name='invitestatus')
participant_role = sa.Enum('admin', 'member', name='participantrole')
unlock_status = sa.Enum('valid', 'invalid', 'duplicate', name='unlockstatus')


def upgrade() -> None:
    # Users
    op.create_table(
        'users',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('email', sa.String(), nullable=False, unique=True, index=True),
        sa.Column('hashed_password', sa.String(), nullable=False),
        sa.Column('is_active', sa.Boolean(), server_default='true'),
        sa.Column('email_verified', sa.Boolean(), server_default='false'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    # Capsules
    op.create_table(
        'capsules',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('title', sa.String(200), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('created_by', sa.Integer(), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('admin_user_id', sa.Integer(), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('threshold_k', sa.Integer(), nullable=False),
        sa.Column('participants_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('open_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('open_at_enabled', sa.Boolean(), server_default='false'),
        sa.Column('state', capsule_state, nullable=False, server_default='invitation'),
        sa.Column('version', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('opened_at', sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index('ix_capsules_id', 'capsules', ['id'])

    # Capsule Participants
    op.create_table(
        'capsule_participants',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('capsule_id', sa.Integer(), sa.ForeignKey('capsules.id'), nullable=False),
        sa.Column('user_id', sa.Integer(), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('role', participant_role, nullable=False, server_default='member'),
        sa.Column('invite_status', invite_status, nullable=False, server_default='pending'),
        sa.Column('joined_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('removed_at', sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index('ix_capsule_participants_id', 'capsule_participants', ['id'])

    # Capsule Messages
    op.create_table(
        'capsule_messages',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('capsule_id', sa.Integer(), sa.ForeignKey('capsules.id'), nullable=False),
        sa.Column('participant_id', sa.Integer(), sa.ForeignKey('capsule_participants.id'), nullable=False),
        sa.Column('ciphertext', sa.Text(), nullable=False),
        sa.Column('nonce', sa.Text(), nullable=False),
        sa.Column('aad', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('locked_at', sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index('ix_capsule_messages_id', 'capsule_messages', ['id'])

    # Participant Secret Shares
    op.create_table(
        'participant_secret_shares',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('capsule_id', sa.Integer(), sa.ForeignKey('capsules.id'), nullable=False),
        sa.Column('participant_id', sa.Integer(), sa.ForeignKey('capsule_participants.id'), nullable=False),
        sa.Column('share_encrypted', sa.Text(), nullable=False),
        sa.Column('salt', sa.Text(), nullable=False),
        sa.Column('kdf_params', sa.Text(), nullable=True),
        sa.Column('nonce', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('locked_at', sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index('ix_participant_secret_shares_id', 'participant_secret_shares', ['id'])

    # Password Deposits
    op.create_table(
        'password_deposits',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('capsule_id', sa.Integer(), sa.ForeignKey('capsules.id'), nullable=False),
        sa.Column('participant_id', sa.Integer(), sa.ForeignKey('capsule_participants.id'), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('latitude', sa.Float(), nullable=True),
        sa.Column('longitude', sa.Float(), nullable=True),
        sa.Column('locked_at', sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index('ix_password_deposits_id', 'password_deposits', ['id'])

    # Unlock Submissions
    op.create_table(
        'unlock_submissions',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('capsule_id', sa.Integer(), sa.ForeignKey('capsules.id'), nullable=False),
        sa.Column('participant_id', sa.Integer(), sa.ForeignKey('capsule_participants.id'), nullable=False),
        sa.Column('status', unlock_status, nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index('ix_unlock_submissions_id', 'unlock_submissions', ['id'])

    # Audit Logs
    op.create_table(
        'audit_logs',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column('capsule_id', sa.Integer(), sa.ForeignKey('capsules.id'), nullable=False),
        sa.Column('actor_user_id', sa.Integer(), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('action', sa.String(100), nullable=False),
        sa.Column('payload', postgresql.JSONB(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index('ix_audit_logs_id', 'audit_logs', ['id'])


def downgrade() -> None:
    op.drop_table('audit_logs')
    op.drop_table('unlock_submissions')
    op.drop_table('password_deposits')
    op.drop_table('participant_secret_shares')
    op.drop_table('capsule_messages')
    op.drop_table('capsule_participants')
    op.drop_table('capsules')
    op.drop_table('users')

    # Drop enum types
    unlock_status.drop(op.get_bind(), checkfirst=True)
    participant_role.drop(op.get_bind(), checkfirst=True)
    invite_status.drop(op.get_bind(), checkfirst=True)
    capsule_state.drop(op.get_bind(), checkfirst=True)
