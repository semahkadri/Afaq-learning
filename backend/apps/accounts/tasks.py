"""Celery tasks for the accounts app."""

import logging

from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils import timezone
from django.utils.html import strip_tags

logger = logging.getLogger(__name__)


@shared_task(
    bind=True,
    max_retries=3,
    default_retry_delay=60,
    name="apps.accounts.tasks.send_verification_email",
)
def send_verification_email(self, user_id, verification_url):
    """
    Send an email verification link to the user.

    Args:
        user_id: UUID of the user to verify.
        verification_url: The full verification URL with token.
    """
    from apps.accounts.models import CustomUser

    try:
        user = CustomUser.objects.get(id=user_id)
    except CustomUser.DoesNotExist:
        logger.error("User with id %s not found for verification email.", user_id)
        return

    subject = "AFAQ (آفاق) - Verify your email address"
    context = {
        "user": user,
        "verification_url": verification_url,
        "platform_name": "AFAQ",
    }

    try:
        html_message = render_to_string(
            "accounts/emails/verify_email.html", context
        )
        plain_message = strip_tags(html_message)
    except Exception:
        # Fallback if template does not exist
        plain_message = (
            f"Hello {user.full_name},\n\n"
            f"Please verify your email address by clicking the link below:\n\n"
            f"{verification_url}\n\n"
            f"Thank you,\nفريق آفاق | AFAQ Team"
        )
        html_message = None

    try:
        send_mail(
            subject=subject,
            message=plain_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            html_message=html_message,
            fail_silently=False,
        )
        logger.info("Verification email sent to %s.", user.email)
    except Exception as exc:
        logger.error(
            "Failed to send verification email to %s: %s", user.email, str(exc)
        )
        raise self.retry(exc=exc)


@shared_task(name="apps.accounts.tasks.clean_expired_tokens")
def clean_expired_tokens():
    """
    Remove expired outstanding tokens and blacklisted tokens
    from the database to keep it clean.
    """
    from rest_framework_simplejwt.token_blacklist.models import (
        BlacklistedToken,
        OutstandingToken,
    )

    now = timezone.now()

    # Delete blacklisted tokens whose outstanding token has expired
    expired_blacklisted = BlacklistedToken.objects.filter(
        token__expires_at__lt=now,
    )
    blacklisted_count = expired_blacklisted.count()
    expired_blacklisted.delete()

    # Delete outstanding tokens that have expired and are not blacklisted
    expired_outstanding = OutstandingToken.objects.filter(
        expires_at__lt=now,
        blacklistedtoken__isnull=True,
    )
    outstanding_count = expired_outstanding.count()
    expired_outstanding.delete()

    logger.info(
        "Cleaned %d expired blacklisted tokens and %d expired outstanding tokens.",
        blacklisted_count,
        outstanding_count,
    )
