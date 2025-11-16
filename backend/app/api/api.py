"""Main API router."""

from fastapi import APIRouter

from app.api.endpoints import auth, users, capsules

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(capsules.router, prefix="/capsules", tags=["capsules"])