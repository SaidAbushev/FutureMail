"""Celery configuration for background tasks."""

from celery import Celery
from celery.schedules import crontab

from app.core.config import settings

celery_app = Celery(
    "futuremail",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["app.tasks"]
)

# Configure Celery
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)

# Configure periodic tasks
celery_app.conf.beat_schedule = {
    "check-scheduled-capsules": {
        "task": "app.tasks.check_and_deliver_capsules",
        "schedule": crontab(minute="*/5"),  # Run every 5 minutes
    },
}

# Task to check and deliver scheduled capsules
@celery_app.task
def check_and_deliver_capsules():
    """Check for scheduled capsules and deliver them."""
    from app.services.capsule import capsule_service
    from app.services.email import send_capsule_email
    from app.db.database import AsyncSessionLocal
    import asyncio

    async def deliver():
        async with AsyncSessionLocal() as db:
            capsules = await capsule_service.get_scheduled(db)
            for capsule in capsules:
                # Send email
                await send_capsule_email(capsule)
                # Mark as delivered
                await capsule_service.mark_delivered(db, capsule_id=capsule.id)

    asyncio.run(deliver())