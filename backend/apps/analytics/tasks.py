"""Analytics Celery tasks."""

import logging

from celery import shared_task
from django.db.models import Avg, Count, Sum
from django.utils import timezone

logger = logging.getLogger(__name__)


@shared_task
def update_course_stats():
    """Update denormalized course statistics."""
    from apps.courses.models import Course
    from apps.progress.models import Enrollment

    for course in Course.objects.filter(status="published"):
        enrollments = Enrollment.objects.filter(course=course, is_active=True)
        course.enrollment_count = enrollments.count()
        course.total_lessons = course.chapters.aggregate(
            total=Count("lessons")
        )["total"] or 0
        course.save(update_fields=["enrollment_count", "total_lessons", "updated_at"])

    logger.info("Course stats updated successfully")


@shared_task
def aggregate_daily_metrics():
    """Aggregate daily platform metrics."""
    from apps.accounts.models import CustomUser
    from apps.certificates.models import IssuedCertificate
    from apps.courses.models import Course
    from apps.payments.models import Payment
    from apps.progress.models import Enrollment

    from .models import PlatformMetric

    today = timezone.now().date()

    metric, _ = PlatformMetric.objects.update_or_create(
        date=today,
        defaults={
            "total_users": CustomUser.objects.filter(is_active=True).count(),
            "new_users": CustomUser.objects.filter(created_at__date=today).count(),
            "total_enrollments": Enrollment.objects.filter(is_active=True).count(),
            "new_enrollments": Enrollment.objects.filter(enrolled_at__date=today).count(),
            "total_revenue": Payment.objects.filter(
                status="completed"
            ).aggregate(total=Sum("amount"))["total"] or 0,
            "daily_revenue": Payment.objects.filter(
                status="completed", paid_at__date=today
            ).aggregate(total=Sum("amount"))["total"] or 0,
            "total_courses": Course.objects.filter(status="published").count(),
            "total_certificates_issued": IssuedCertificate.objects.count(),
            "avg_completion_rate": Enrollment.objects.filter(
                is_active=True
            ).aggregate(avg=Avg("progress_pct"))["avg"] or 0,
        },
    )

    logger.info("Daily metrics aggregated for %s", today)
