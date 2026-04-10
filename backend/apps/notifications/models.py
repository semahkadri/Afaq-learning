"""Notification models."""

from django.conf import settings
from django.db import models

from core.models import BaseModel


class Notification(BaseModel):
    """User notification."""

    TYPE_CHOICES = [
        ("course_update", "Course Update"),
        ("new_lesson", "New Lesson Published"),
        ("live_reminder", "Live Session Reminder"),
        ("quiz_result", "Quiz/Exam Result"),
        ("payment", "Payment Confirmation"),
        ("forum_reply", "Forum Reply"),
        ("message", "New Message"),
        ("announcement", "Platform Announcement"),
        ("promotion", "Promotional Offer"),
        ("certificate", "Certificate Issued"),
        ("enrollment", "New Enrollment"),
        ("review", "New Review"),
        ("assignment", "Assignment Update"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    type = models.CharField(max_length=30, choices=TYPE_CHOICES)
    title = models.CharField(max_length=300)
    message = models.TextField()
    data = models.JSONField(default=dict, blank=True, help_text="Additional data: action URL, related object IDs")
    is_read = models.BooleanField(default=False, db_index=True)
    read_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "is_read", "-created_at"]),
        ]

    def __str__(self):
        return f"{self.type}: {self.title} -> {self.user.email}"

    def mark_read(self):
        if not self.is_read:
            from django.utils import timezone
            self.is_read = True
            self.read_at = timezone.now()
            self.save(update_fields=["is_read", "read_at", "updated_at"])


class NotificationPreference(BaseModel):
    """User notification preferences."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notification_preferences",
    )
    email_course_updates = models.BooleanField(default=True)
    email_promotions = models.BooleanField(default=True)
    email_forum_replies = models.BooleanField(default=True)
    email_messages = models.BooleanField(default=True)
    push_new_lessons = models.BooleanField(default=True)
    push_live_reminders = models.BooleanField(default=True)
    push_quiz_results = models.BooleanField(default=True)
    push_messages = models.BooleanField(default=True)
    push_announcements = models.BooleanField(default=True)

    def __str__(self):
        return f"Preferences for {self.user.email}"
