"""Notification Celery tasks."""

import logging

from asgiref.sync import async_to_sync
from celery import shared_task
from channels.layers import get_channel_layer

logger = logging.getLogger(__name__)


@shared_task
def create_notification(user_id, notification_type, title, message, data=None):
    """Create a notification and push it via WebSocket."""
    from .models import Notification

    notification = Notification.objects.create(
        user_id=user_id,
        type=notification_type,
        title=title,
        message=message,
        data=data or {},
    )

    # Push via WebSocket
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        f"notifications_{user_id}",
        {
            "type": "send_notification",
            "notification": {
                "id": str(notification.id),
                "type": notification.type,
                "title": notification.title,
                "message": notification.message,
                "data": notification.data,
                "created_at": notification.created_at.isoformat(),
            },
        },
    )

    return str(notification.id)


@shared_task
def send_notification_email(user_id, subject, message):
    """Send notification email to user."""
    from django.core.mail import send_mail
    from django.conf import settings
    from apps.accounts.models import CustomUser

    try:
        user = CustomUser.objects.get(id=user_id)
    except CustomUser.DoesNotExist:
        return

    prefs = getattr(user, "notification_preferences", None)
    if prefs and not prefs.email_course_updates:
        return

    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=True,
    )


@shared_task
def broadcast_notification(notification_type, title, message, data=None):
    """Broadcast a notification to all active users."""
    from apps.accounts.models import CustomUser

    user_ids = CustomUser.objects.filter(is_active=True).values_list("id", flat=True)
    for user_id in user_ids:
        create_notification.delay(str(user_id), notification_type, title, message, data)
