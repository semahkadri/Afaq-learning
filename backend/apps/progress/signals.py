"""Progress signals."""

from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import LessonProgress


@receiver(post_save, sender=LessonProgress)
def update_enrollment_progress(sender, instance, **kwargs):
    """Recalculate enrollment progress when lesson progress is saved."""
    if instance.is_completed:
        instance.enrollment.recalculate_progress()
