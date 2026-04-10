"""User and profile models for the accounts app."""

import uuid

from django.conf import settings
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from phonenumber_field.modelfields import PhoneNumberField

from core.models import BaseModel
from apps.accounts.managers import CustomUserManager


class CustomUser(AbstractBaseUser, PermissionsMixin):
    """Custom user model using email instead of username."""

    class Role(models.TextChoices):
        STUDENT = "student", "Student"
        INSTRUCTOR = "instructor", "Instructor"
        PARENT = "parent", "Parent"
        INSTITUTION = "institution", "Institution"
        ADMIN = "admin", "Admin"

    class Language(models.TextChoices):
        ARABIC = "ar", "Arabic"
        FRENCH = "fr", "French"
        ENGLISH = "en", "English"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField("email address", unique=True, db_index=True)
    phone = PhoneNumberField("phone number", blank=True, null=True, unique=True)
    first_name = models.CharField("first name", max_length=150)
    last_name = models.CharField("last name", max_length=150)
    role = models.CharField(
        "role",
        max_length=20,
        choices=Role.choices,
        default=Role.STUDENT,
        db_index=True,
    )
    avatar = models.ImageField(
        "avatar",
        upload_to="avatars/%Y/%m/",
        blank=True,
        null=True,
    )
    is_verified = models.BooleanField("email verified", default=False)
    language_pref = models.CharField(
        "language preference",
        max_length=2,
        choices=Language.choices,
        default=Language.ARABIC,
    )

    # Django auth fields
    is_active = models.BooleanField("active", default=True)
    is_staff = models.BooleanField("staff status", default=False)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = CustomUserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name"]

    class Meta:
        verbose_name = "user"
        verbose_name_plural = "users"
        ordering = ["-created_at"]

    def __str__(self):
        return self.email

    @property
    def full_name(self):
        """Return the user's full name."""
        return f"{self.first_name} {self.last_name}".strip()


class StudentProfile(BaseModel):
    """Extended profile for students."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="student_profile",
    )
    level = models.ForeignKey(
        "courses.Level",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
    )
    section = models.ForeignKey(
        "courses.Section",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
    )
    school_name = models.CharField("school name", max_length=255, blank=True)
    governorate = models.CharField("governorate", max_length=100, blank=True)
    bio = models.TextField("bio", blank=True)
    date_of_birth = models.DateField("date of birth", null=True, blank=True)
    xp_points = models.PositiveIntegerField("XP points", default=0)
    current_streak = models.PositiveIntegerField("current streak", default=0)
    longest_streak = models.PositiveIntegerField("longest streak", default=0)

    class Meta:
        verbose_name = "student profile"
        verbose_name_plural = "student profiles"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Student: {self.user.full_name}"


class InstructorProfile(BaseModel):
    """Extended profile for instructors."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="instructor_profile",
    )
    bio = models.TextField("bio", blank=True)
    specialization = models.CharField("specialization", max_length=255, blank=True)
    qualifications = models.TextField("qualifications", blank=True)
    years_experience = models.PositiveIntegerField("years of experience", default=0)
    is_verified = models.BooleanField("verified instructor", default=False)
    rating_avg = models.DecimalField(
        "average rating",
        max_digits=3,
        decimal_places=2,
        default=0.00,
        validators=[MinValueValidator(0), MaxValueValidator(5)],
    )
    total_students = models.PositiveIntegerField("total students", default=0)
    total_courses = models.PositiveIntegerField("total courses", default=0)
    payout_info = models.JSONField("payout information", default=dict, blank=True)

    class Meta:
        verbose_name = "instructor profile"
        verbose_name_plural = "instructor profiles"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Instructor: {self.user.full_name}"


class ParentLink(BaseModel):
    """Links a parent user to a student user."""

    parent = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="children_links",
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="parent_links",
    )
    is_approved = models.BooleanField("approved", default=False)

    class Meta:
        verbose_name = "parent link"
        verbose_name_plural = "parent links"
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["parent", "student"],
                name="unique_parent_student_link",
            ),
        ]

    def __str__(self):
        return f"{self.parent.full_name} -> {self.student.full_name}"
