"""Content delivery models - Video processing and media."""

from django.db import models

from core.models import BaseModel


class VideoAsset(BaseModel):
    """Processed video asset with multiple quality renditions."""

    STATUS_CHOICES = [
        ("pending", "Pending Processing"),
        ("processing", "Processing"),
        ("ready", "Ready"),
        ("failed", "Failed"),
    ]

    lesson = models.OneToOneField(
        "courses.Lesson",
        on_delete=models.CASCADE,
        related_name="video_asset",
        null=True,
        blank=True,
    )
    original_file = models.FileField(upload_to="videos/originals/")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    duration = models.PositiveIntegerField(default=0, help_text="Duration in seconds")
    file_size = models.BigIntegerField(default=0, help_text="Original file size in bytes")

    # HLS renditions
    hls_master_url = models.URLField(blank=True, default="")
    hls_720p_url = models.URLField(blank=True, default="")
    hls_1080p_url = models.URLField(blank=True, default="")
    hls_480p_url = models.URLField(blank=True, default="")

    thumbnail = models.ImageField(upload_to="videos/thumbnails/", blank=True)
    subtitles_url = models.URLField(blank=True, default="")
    processing_error = models.TextField(blank=True, default="")
    processed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Video for {self.lesson}" if self.lesson else f"Video {self.id}"
