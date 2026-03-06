"""Celery configuration for background tasks."""

from celery import Celery
from celery.schedules import crontab

from app.core.config import settings

celery_app = Celery(
    "timecapsule",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["app.tasks"]
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)

celery_app.conf.beat_schedule = {
    "check-capsule-open-dates": {
        "task": "app.tasks.check_capsule_open_dates",
        "schedule": crontab(minute="*/5"),
    },
}


@celery_app.task
def check_capsule_open_dates():
    """Check sealed capsules with open_at dates that have passed."""
    # TODO: implement auto-open logic for capsules with open_at_enabled
    pass


@celery_app.task
def send_notification_email(to_email: str, subject: str, body: str):
    """Send notification email (invitations, state transitions, etc.)."""
    # TODO: implement email sending via aiosmtplib
    pass