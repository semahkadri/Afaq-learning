"""Signals for automatically creating user profiles based on role."""

from django.conf import settings
from django.db.models.signals import post_save
from django.dispatch import receiver

from apps.accounts.models import CustomUser, StudentProfile, InstructorProfile


@receiver(post_save, sender=CustomUser)
def create_user_profile(sender, instance, created, **kwargs):
    """Create the appropriate profile when a new user is created."""
    if not created:
        return

    if instance.role == CustomUser.Role.STUDENT:
        StudentProfile.objects.get_or_create(user=instance)
    elif instance.role == CustomUser.Role.INSTRUCTOR:
        InstructorProfile.objects.get_or_create(user=instance)
