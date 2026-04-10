"""Admin configuration for the courses app."""

from django.contrib import admin
from django.utils.html import format_html

from apps.courses.models import Category, Chapter, Course, Lesson, Level, Resource, Section


# ──────────────────────────────────────────────
# Inlines
# ──────────────────────────────────────────────

class ChapterInline(admin.TabularInline):
    model = Chapter
    extra = 0
    fields = ["title", "title_ar", "order", "is_free_preview"]
    ordering = ["order"]
    show_change_link = True


class LessonInline(admin.TabularInline):
    model = Lesson
    extra = 0
    fields = ["title", "lesson_type", "order", "duration", "is_free_preview"]
    ordering = ["order"]
    show_change_link = True


class ResourceInline(admin.TabularInline):
    model = Resource
    extra = 0
    fields = ["title", "file", "file_type", "file_size", "download_count"]
    readonly_fields = ["file_type", "file_size", "download_count"]


# ──────────────────────────────────────────────
# Category Admin
# ──────────────────────────────────────────────

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "name_ar", "slug", "icon", "order", "is_active", "course_count"]
    list_filter = ["is_active"]
    list_editable = ["order", "is_active"]
    search_fields = ["name", "name_ar"]
    prepopulated_fields = {"slug": ("name",)}
    ordering = ["order", "name"]

    def course_count(self, obj):
        return obj.courses.filter(status=Course.Status.PUBLISHED, is_deleted=False).count()

    course_count.short_description = "Published Courses"


# ──────────────────────────────────────────────
# Level Admin
# ──────────────────────────────────────────────

@admin.register(Level)
class LevelAdmin(admin.ModelAdmin):
    list_display = ["name", "name_ar", "slug", "order", "is_active"]
    list_filter = ["is_active"]
    list_editable = ["order", "is_active"]
    search_fields = ["name", "name_ar"]
    prepopulated_fields = {"slug": ("name",)}
    ordering = ["order", "name"]


# ──────────────────────────────────────────────
# Section Admin
# ──────────────────────────────────────────────

@admin.register(Section)
class SectionAdmin(admin.ModelAdmin):
    list_display = ["name", "name_ar", "slug", "level", "is_active"]
    list_filter = ["is_active", "level"]
    search_fields = ["name", "name_ar"]
    prepopulated_fields = {"slug": ("name",)}
    ordering = ["level__order", "name"]
    autocomplete_fields = ["level"]


# ──────────────────────────────────────────────
# Course Admin
# ──────────────────────────────────────────────

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = [
        "title",
        "instructor",
        "category",
        "level",
        "price",
        "status",
        "is_featured",
        "enrollment_count",
        "rating_display",
        "published_at",
    ]
    list_filter = [
        "status",
        "is_free",
        "is_featured",
        "language",
        "category",
        "level",
    ]
    list_editable = ["status", "is_featured"]
    search_fields = [
        "title",
        "title_ar",
        "description",
        "instructor__email",
        "instructor__first_name",
        "instructor__last_name",
    ]
    prepopulated_fields = {"slug": ("title",)}
    autocomplete_fields = ["instructor", "category", "level", "section"]
    readonly_fields = [
        "total_duration",
        "total_lessons",
        "enrollment_count",
        "rating_avg",
        "rating_count",
        "published_at",
        "created_at",
        "updated_at",
    ]
    fieldsets = (
        (
            "Basic Information",
            {
                "fields": (
                    "title",
                    "title_ar",
                    "slug",
                    "description",
                    "description_ar",
                    "thumbnail",
                    "preview_video",
                ),
            },
        ),
        (
            "Classification",
            {
                "fields": (
                    "instructor",
                    "category",
                    "level",
                    "section",
                    "language",
                ),
            },
        ),
        (
            "Pricing",
            {
                "fields": (
                    "price",
                    "discount_price",
                    "is_free",
                ),
            },
        ),
        (
            "Status & Visibility",
            {
                "fields": (
                    "status",
                    "is_featured",
                    "published_at",
                ),
            },
        ),
        (
            "Content Details",
            {
                "fields": (
                    "objectives",
                    "prerequisites",
                ),
            },
        ),
        (
            "Statistics (read-only)",
            {
                "classes": ("collapse",),
                "fields": (
                    "total_duration",
                    "total_lessons",
                    "enrollment_count",
                    "rating_avg",
                    "rating_count",
                ),
            },
        ),
        (
            "Timestamps",
            {
                "classes": ("collapse",),
                "fields": ("created_at", "updated_at"),
            },
        ),
    )
    inlines = [ChapterInline]
    date_hierarchy = "created_at"

    def rating_display(self, obj):
        if obj.rating_count == 0:
            return "No ratings"
        return format_html(
            "{:.1f} ({} reviews)",
            obj.rating_avg,
            obj.rating_count,
        )

    rating_display.short_description = "Rating"

    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            "instructor", "category", "level", "section"
        )


# ──────────────────────────────────────────────
# Chapter Admin
# ──────────────────────────────────────────────

@admin.register(Chapter)
class ChapterAdmin(admin.ModelAdmin):
    list_display = ["title", "course", "order", "is_free_preview", "lesson_count"]
    list_filter = ["is_free_preview", "course__status"]
    search_fields = ["title", "title_ar", "course__title"]
    autocomplete_fields = ["course"]
    ordering = ["course", "order"]
    inlines = [LessonInline]

    def lesson_count(self, obj):
        return obj.lessons.count()

    lesson_count.short_description = "Lessons"


# ──────────────────────────────────────────────
# Lesson Admin
# ──────────────────────────────────────────────

@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = [
        "title",
        "chapter",
        "lesson_type",
        "order",
        "duration_display",
        "is_free_preview",
        "is_downloadable",
    ]
    list_filter = ["lesson_type", "is_free_preview", "is_downloadable"]
    search_fields = ["title", "title_ar", "chapter__title", "chapter__course__title"]
    autocomplete_fields = ["chapter"]
    prepopulated_fields = {"slug": ("title",)}
    ordering = ["chapter__course", "chapter__order", "order"]
    inlines = [ResourceInline]

    def duration_display(self, obj):
        if obj.duration == 0:
            return "-"
        minutes, seconds = divmod(obj.duration, 60)
        hours, minutes = divmod(minutes, 60)
        if hours:
            return f"{hours}h {minutes}m {seconds}s"
        return f"{minutes}m {seconds}s"

    duration_display.short_description = "Duration"


# ──────────────────────────────────────────────
# Resource Admin
# ──────────────────────────────────────────────

@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = ["title", "lesson", "file_type", "file_size_display", "download_count"]
    list_filter = ["file_type"]
    search_fields = ["title", "lesson__title"]
    autocomplete_fields = ["lesson"]
    readonly_fields = ["file_type", "file_size", "download_count"]

    def file_size_display(self, obj):
        if obj.file_size == 0:
            return "-"
        if obj.file_size < 1024:
            return f"{obj.file_size} B"
        if obj.file_size < 1024 * 1024:
            return f"{obj.file_size / 1024:.1f} KB"
        return f"{obj.file_size / (1024 * 1024):.1f} MB"

    file_size_display.short_description = "File Size"
