"""Signals for the courses app.

Updates denormalized course stats when chapters or lessons are changed.
"""

from django.db.models import Sum
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from apps.courses.models import Chapter, Course, Lesson


def _update_course_stats(course_id):
    """Recompute and update denormalized stats for a course."""
    try:
        course = Course.objects.get(pk=course_id)
    except Course.DoesNotExist:
        return

    lessons = Lesson.objects.filter(chapter__course=course)
    total_lessons = lessons.count()
    total_duration = lessons.aggregate(total=Sum("duration"))["total"] or 0

    Course.objects.filter(pk=course.pk).update(
        total_lessons=total_lessons,
        total_duration=total_duration,
    )


# ──────────────────────────────────────────────
# Lesson signals
# ──────────────────────────────────────────────

@receiver(post_save, sender=Lesson)
def lesson_saved(sender, instance, **kwargs):
    """Update course stats when a lesson is created or updated."""
    if instance.chapter_id:
        try:
            course_id = instance.chapter.course_id
            _update_course_stats(course_id)
        except (Chapter.DoesNotExist, AttributeError):
            pass


@receiver(post_delete, sender=Lesson)
def lesson_deleted(sender, instance, **kwargs):
    """Update course stats when a lesson is deleted."""
    if instance.chapter_id:
        try:
            course_id = instance.chapter.course_id
            _update_course_stats(course_id)
        except (Chapter.DoesNotExist, AttributeError):
            pass


# ──────────────────────────────────────────────
# Chapter signals
# ──────────────────────────────────────────────

@receiver(post_delete, sender=Chapter)
def chapter_deleted(sender, instance, **kwargs):
    """Update course stats when a chapter is deleted (cascades lesson deletes)."""
    if instance.course_id:
        _update_course_stats(instance.course_id)
