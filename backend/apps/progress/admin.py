"""Progress admin configuration."""

from django.contrib import admin

from .models import Bookmark, Enrollment, LessonProgress, Note, UserStreak, Wishlist


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ["student", "course", "progress_pct", "source", "is_active", "enrolled_at"]
    list_filter = ["source", "is_active", "enrolled_at"]
    search_fields = ["student__email", "course__title"]
    readonly_fields = ["enrolled_at", "completed_at"]


@admin.register(LessonProgress)
class LessonProgressAdmin(admin.ModelAdmin):
    list_display = ["enrollment", "lesson", "is_completed", "time_spent", "last_accessed"]
    list_filter = ["is_completed"]


@admin.register(UserStreak)
class UserStreakAdmin(admin.ModelAdmin):
    list_display = ["user", "date", "activity_count"]
    list_filter = ["date"]


@admin.register(Bookmark)
class BookmarkAdmin(admin.ModelAdmin):
    list_display = ["user", "lesson", "created_at"]


@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):
    list_display = ["user", "lesson", "created_at"]


@admin.register(Wishlist)
class WishlistAdmin(admin.ModelAdmin):
    list_display = ["user", "course", "created_at"]
