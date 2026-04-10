from django.contrib import admin

from .models import LiveAttendance, LiveSession


@admin.register(LiveSession)
class LiveSessionAdmin(admin.ModelAdmin):
    list_display = ["title", "course", "instructor", "status", "scheduled_at", "duration_minutes"]
    list_filter = ["status", "scheduled_at"]
    search_fields = ["title", "course__title", "instructor__email"]


@admin.register(LiveAttendance)
class LiveAttendanceAdmin(admin.ModelAdmin):
    list_display = ["session", "user", "joined_at", "left_at", "duration_seconds"]
