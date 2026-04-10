"""Live session models."""

import uuid

from django.conf import settings
from django.db import models

from core.models import BaseModel


class LiveSession(BaseModel):
    """Scheduled or active live session."""

    STATUS_CHOICES = [
        ("scheduled", "Scheduled"),
        ("live", "Live"),
        ("ended", "Ended"),
        ("cancelled", "Cancelled"),
    ]

    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.CASCADE,
        related_name="live_sessions",
    )
    instructor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="live_sessions",
    )
    title = models.CharField(max_length=300)
    description = models.TextField(blank=True, default="")
    scheduled_at = models.DateTimeField(db_index=True)
    duration_minutes = models.PositiveIntegerField(default=60)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="scheduled")
    recording_url = models.URLField(blank=True, default="")
    max_participants = models.PositiveIntegerField(default=500)
    room_id = models.CharField(max_length=100, unique=True, default=uuid.uuid4)
    started_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-scheduled_at"]
        indexes = [
            models.Index(fields=["status", "-scheduled_at"]),
            models.Index(fields=["course", "status"]),
        ]

    def __str__(self):
        return f"{self.title} ({self.status})"


class LiveAttendance(BaseModel):
    """Track attendance in live sessions."""

    session = models.ForeignKey(
        LiveSession,
        on_delete=models.CASCADE,
        related_name="attendees",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="live_attendances",
    )
    joined_at = models.DateTimeField(auto_now_add=True)
    left_at = models.DateTimeField(null=True, blank=True)
    duration_seconds = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-joined_at"]
        unique_together = ["session", "user"]

    def __str__(self):
        return f"{self.user.email} in {self.session.title}"
