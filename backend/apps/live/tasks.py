"""Live session Celery tasks."""

import logging

from celery import shared_task
from django.utils import timezone

logger = logging.getLogger(__name__)


@shared_task
def send_live_session_reminders():
    """Send reminders for upcoming live sessions (within next 15 minutes)."""
    from .models import LiveSession
    from apps.notifications.tasks import create_notification
    from apps.progress.models import Enrollment

    now = timezone.now()
    upcoming = LiveSession.objects.filter(
        status="scheduled",
        scheduled_at__gte=now,
        scheduled_at__lte=now + timezone.timedelta(minutes=15),
    ).select_related("course", "instructor")

    for session in upcoming:
        enrolled_users = Enrollment.objects.filter(
            course=session.course, is_active=True
        ).values_list("student_id", flat=True)

        for user_id in enrolled_users:
            create_notification.delay(
                str(user_id),
                "live_reminder",
                f"Live session starting soon: {session.title}",
                f"{session.title} starts in 15 minutes. Join now!",
                {"session_id": str(session.id)},
            )
        logger.info("Sent reminders for live session: %s", session.title)
