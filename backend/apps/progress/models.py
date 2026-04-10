"""Progress tracking models."""

from django.conf import settings
from django.db import models

from core.models import BaseModel


class Enrollment(BaseModel):
    """Tracks student enrollment in a course."""

    SOURCE_CHOICES = [
        ("purchase", "Direct Purchase"),
        ("subscription", "Subscription"),
        ("free", "Free Enrollment"),
        ("admin", "Admin Granted"),
    ]

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="enrollments",
    )
    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.CASCADE,
        related_name="enrollments",
    )
    enrolled_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    progress_pct = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    last_accessed = models.DateTimeField(auto_now=True)
    source = models.CharField(max_length=20, choices=SOURCE_CHOICES, default="purchase")
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["-enrolled_at"]
        unique_together = ["student", "course"]
        indexes = [
            models.Index(fields=["student", "is_active"]),
            models.Index(fields=["course", "is_active"]),
        ]

    def __str__(self):
        return f"{self.student.email} - {self.course.title}"

    def recalculate_progress(self):
        """Recalculate course completion percentage."""
        total_lessons = self.course.total_lessons
        if total_lessons == 0:
            return

        completed = self.lesson_progress.filter(is_completed=True).count()
        self.progress_pct = round((completed / total_lessons) * 100, 2)

        if self.progress_pct >= 100 and not self.completed_at:
            from django.utils import timezone
            self.completed_at = timezone.now()

        self.save(update_fields=["progress_pct", "completed_at", "updated_at"])

    @property
    def lessons_count(self):
        return self.lesson_progress.filter(is_completed=True).count()


class LessonProgress(BaseModel):
    """Tracks progress for individual lessons."""

    enrollment = models.ForeignKey(
        Enrollment,
        on_delete=models.CASCADE,
        related_name="lesson_progress",
    )
    lesson = models.ForeignKey(
        "courses.Lesson",
        on_delete=models.CASCADE,
        related_name="progress_records",
    )
    is_completed = models.BooleanField(default=False)
    video_position = models.PositiveIntegerField(default=0, help_text="Video position in seconds")
    time_spent = models.PositiveIntegerField(default=0, help_text="Total time spent in seconds")
    completed_at = models.DateTimeField(null=True, blank=True)
    last_accessed = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-last_accessed"]
        unique_together = ["enrollment", "lesson"]

    def __str__(self):
        return f"{self.enrollment.student.email} - {self.lesson.title}"

    def mark_complete(self):
        if not self.is_completed:
            from django.utils import timezone
            self.is_completed = True
            self.completed_at = timezone.now()
            self.save(update_fields=["is_completed", "completed_at", "updated_at"])
            self.enrollment.recalculate_progress()


class UserStreak(BaseModel):
    """Tracks daily learning streaks."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="streaks",
    )
    date = models.DateField()
    activity_count = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["-date"]
        unique_together = ["user", "date"]

    def __str__(self):
        return f"{self.user.email} - {self.date}"


class Bookmark(BaseModel):
    """User bookmarks for lessons."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bookmarks",
    )
    lesson = models.ForeignKey(
        "courses.Lesson",
        on_delete=models.CASCADE,
        related_name="bookmarks",
    )
    video_timestamp = models.PositiveIntegerField(null=True, blank=True, help_text="Timestamp in seconds")
    note = models.TextField(blank=True, default="")

    class Meta:
        ordering = ["-created_at"]
        unique_together = ["user", "lesson"]

    def __str__(self):
        return f"{self.user.email} - {self.lesson.title}"


class Note(BaseModel):
    """User notes for lessons."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notes",
    )
    lesson = models.ForeignKey(
        "courses.Lesson",
        on_delete=models.CASCADE,
        related_name="notes",
    )
    content = models.TextField()
    video_timestamp = models.PositiveIntegerField(null=True, blank=True, help_text="Timestamp in seconds")

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Note by {self.user.email} on {self.lesson.title}"


class Wishlist(BaseModel):
    """User wishlist for courses."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="wishlist",
    )
    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.CASCADE,
        related_name="wishlisted_by",
    )

    class Meta:
        ordering = ["-created_at"]
        unique_together = ["user", "course"]

    def __str__(self):
        return f"{self.user.email} - {self.course.title}"
