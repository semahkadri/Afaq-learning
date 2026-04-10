"""Analytics models for aggregated metrics."""

from django.db import models

from core.models import BaseModel


class PlatformMetric(BaseModel):
    """Daily aggregated platform metrics."""

    date = models.DateField(unique=True, db_index=True)
    total_users = models.PositiveIntegerField(default=0)
    new_users = models.PositiveIntegerField(default=0)
    active_users = models.PositiveIntegerField(default=0)
    total_enrollments = models.PositiveIntegerField(default=0)
    new_enrollments = models.PositiveIntegerField(default=0)
    total_revenue = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    daily_revenue = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_courses = models.PositiveIntegerField(default=0)
    total_lessons_watched = models.PositiveIntegerField(default=0)
    total_quizzes_taken = models.PositiveIntegerField(default=0)
    total_certificates_issued = models.PositiveIntegerField(default=0)
    avg_completion_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0)

    class Meta:
        ordering = ["-date"]

    def __str__(self):
        return f"Metrics for {self.date}"


class CourseMetric(BaseModel):
    """Aggregated metrics per course."""

    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.CASCADE,
        related_name="metrics",
    )
    date = models.DateField(db_index=True)
    views = models.PositiveIntegerField(default=0)
    enrollments = models.PositiveIntegerField(default=0)
    completions = models.PositiveIntegerField(default=0)
    revenue = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    avg_rating = models.DecimalField(max_digits=3, decimal_places=2, default=0)
    avg_progress = models.DecimalField(max_digits=5, decimal_places=2, default=0)

    class Meta:
        ordering = ["-date"]
        unique_together = ["course", "date"]

    def __str__(self):
        return f"{self.course.title} - {self.date}"
