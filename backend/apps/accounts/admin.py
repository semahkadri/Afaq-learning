"""Admin registration for the accounts app."""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from apps.accounts.models import (
    CustomUser,
    InstructorProfile,
    ParentLink,
    StudentProfile,
)


class StudentProfileInline(admin.StackedInline):
    model = StudentProfile
    can_delete = False
    verbose_name_plural = "Student Profile"
    fk_name = "user"
    extra = 0


class InstructorProfileInline(admin.StackedInline):
    model = InstructorProfile
    can_delete = False
    verbose_name_plural = "Instructor Profile"
    fk_name = "user"
    extra = 0


@admin.register(CustomUser)
class CustomUserAdmin(BaseUserAdmin):
    """Admin configuration for the CustomUser model."""

    model = CustomUser
    list_display = (
        "email",
        "first_name",
        "last_name",
        "role",
        "is_verified",
        "is_active",
        "is_staff",
        "created_at",
    )
    list_filter = (
        "role",
        "is_verified",
        "is_active",
        "is_staff",
        "language_pref",
        "created_at",
    )
    search_fields = ("email", "first_name", "last_name", "phone")
    ordering = ("-created_at",)
    readonly_fields = ("id", "created_at", "updated_at")

    fieldsets = (
        (None, {"fields": ("id", "email", "password")}),
        (
            "Personal Info",
            {"fields": ("first_name", "last_name", "phone", "avatar")},
        ),
        (
            "Role & Preferences",
            {"fields": ("role", "language_pref", "is_verified")},
        ),
        (
            "Permissions",
            {
                "fields": (
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                ),
            },
        ),
        ("Dates", {"fields": ("last_login", "created_at", "updated_at")}),
    )

    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "email",
                    "first_name",
                    "last_name",
                    "role",
                    "password1",
                    "password2",
                ),
            },
        ),
    )

    def get_inlines(self, request, obj=None):
        """Show the appropriate profile inline based on the user's role."""
        if obj is None:
            return []
        if obj.role == CustomUser.Role.STUDENT:
            return [StudentProfileInline]
        elif obj.role == CustomUser.Role.INSTRUCTOR:
            return [InstructorProfileInline]
        return []


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    """Admin configuration for the StudentProfile model."""

    list_display = (
        "user",
        "school_name",
        "governorate",
        "level",
        "xp_points",
        "current_streak",
        "created_at",
    )
    list_filter = ("governorate", "level")
    search_fields = (
        "user__email",
        "user__first_name",
        "user__last_name",
        "school_name",
    )
    raw_id_fields = ("user", "level", "section")
    readonly_fields = ("id", "created_at", "updated_at")
    ordering = ("-created_at",)


@admin.register(InstructorProfile)
class InstructorProfileAdmin(admin.ModelAdmin):
    """Admin configuration for the InstructorProfile model."""

    list_display = (
        "user",
        "specialization",
        "years_experience",
        "is_verified",
        "rating_avg",
        "total_students",
        "total_courses",
        "created_at",
    )
    list_filter = ("is_verified", "specialization")
    search_fields = (
        "user__email",
        "user__first_name",
        "user__last_name",
        "specialization",
    )
    raw_id_fields = ("user",)
    readonly_fields = ("id", "created_at", "updated_at")
    ordering = ("-created_at",)


@admin.register(ParentLink)
class ParentLinkAdmin(admin.ModelAdmin):
    """Admin configuration for the ParentLink model."""

    list_display = ("parent", "student", "is_approved", "created_at")
    list_filter = ("is_approved",)
    search_fields = (
        "parent__email",
        "parent__first_name",
        "student__email",
        "student__first_name",
    )
    raw_id_fields = ("parent", "student")
    readonly_fields = ("id", "created_at", "updated_at")
    ordering = ("-created_at",)
