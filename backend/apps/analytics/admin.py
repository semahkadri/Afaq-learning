from django.contrib import admin

from .models import CourseMetric, PlatformMetric


@admin.register(PlatformMetric)
class PlatformMetricAdmin(admin.ModelAdmin):
    list_display = ["date", "total_users", "new_users", "total_enrollments", "daily_revenue"]
    ordering = ["-date"]


@admin.register(CourseMetric)
class CourseMetricAdmin(admin.ModelAdmin):
    list_display = ["course", "date", "views", "enrollments", "revenue"]
    list_filter = ["date"]
