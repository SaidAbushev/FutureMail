# Architect-Orchestrator Memory

## Project: FutureMail / Time Capsule
- **Target**: "Time Capsule -- collective encrypted messages service" per TZ v2
- **Stack**: FastAPI + SQLAlchemy async + PostgreSQL + Redis/Celery (backend), React + Vite + MUI + React Query (frontend)
- **Current state**: Basic email-delivery capsule scaffold; needs full rewrite to match TZ v2 (collective crypto capsules with Shamir SSS, state machine, participants, audit log)

## Key Architecture Gaps (vs TZ v2)
- Models: Only User, Capsule, Attachment exist. Missing: CapsuleParticipant, CapsuleMessage, ParticipantSecretShare, PasswordDeposit, UnlockSubmission, AuditLog
- Capsule model is "email to recipient" paradigm, not "collective encrypted capsule" paradigm
- No state machine (invitation -> message_collection -> deposit_collection -> sealed -> opened/cancelled)
- No cryptography layer (Shamir SSS, AES-GCM, Argon2id)
- No refresh tokens, email verification, password reset
- Security: bcrypt used instead of Argon2id; python-jose instead of PyJWT; no rate limiting
- Frontend pages mostly stubs (Profile, CapsuleDetails, CreateCapsule, PublicCapsules)
- No Alembic migrations configured

## File Structure
- Backend: `backend/app/` with api/, core/, db/, models/, schemas/, services/
- Frontend: `frontend/src/` with pages/, components/, contexts/, services/, types/, styles/
- Infra: docker-compose.yml, Makefile, backend/Dockerfile

## Patterns
- CRUDBase generic service class in `backend/app/services/base.py`
- OAuth2PasswordBearer auth dependency in `backend/app/api/dependencies/auth.py`
- Lifespan context manager in main.py (good, matches CLAUDE.md guidelines)
- Frontend uses AuthContext with localStorage token, axios interceptors
