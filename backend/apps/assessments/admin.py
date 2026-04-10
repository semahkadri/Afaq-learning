"""Admin configuration for the assessments app."""

from django.contrib import admin

from .models import (
    Answer,
    Assignment,
    AssignmentSubmission,
    Question,
    Quiz,
    QuizAttempt,
)


# ──────────────────────────────────────────────
# Inlines
# ──────────────────────────────────────────────


class AnswerInline(admin.TabularInline):
    model = Answer
    extra = 2
    fields = ("text", "text_ar", "is_correct", "order")


class QuestionInline(admin.TabularInline):
    model = Question
    extra = 1
    fields = ("question_type", "text", "points", "order", "difficulty")
    show_change_link = True


class AssignmentSubmissionInline(admin.TabularInline):
    model = AssignmentSubmission
    extra = 0
    readonly_fields = ("student", "submitted_at", "score", "graded_by", "graded_at")
    fields = ("student", "file", "text_content", "score", "feedback", "graded_by", "submitted_at", "graded_at")


# ──────────────────────────────────────────────
# Model Admins
# ──────────────────────────────────────────────


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = (
        "title", "course", "lesson", "quiz_type",
        "passing_score", "max_attempts", "is_active", "created_at",
    )
    list_filter = ("quiz_type", "is_active", "course")
    search_fields = ("title", "description")
    inlines = [QuestionInline]
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = (
        "text_preview", "quiz", "question_type",
        "points", "order", "difficulty",
    )
    list_filter = ("question_type", "difficulty", "quiz")
    search_fields = ("text", "text_ar")
    inlines = [AnswerInline]
    readonly_fields = ("id", "created_at", "updated_at")

    @admin.display(description="Text")
    def text_preview(self, obj):
        return obj.text[:80] if obj.text else "-"


@admin.register(Answer)
class AnswerAdmin(admin.ModelAdmin):
    list_display = ("text_preview", "question", "is_correct", "order")
    list_filter = ("is_correct",)
    search_fields = ("text", "text_ar")
    readonly_fields = ("id", "created_at", "updated_at")

    @admin.display(description="Text")
    def text_preview(self, obj):
        return obj.text[:60] if obj.text else "-"


@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = (
        "student", "quiz", "score", "total_points",
        "percentage", "passed", "started_at", "completed_at",
    )
    list_filter = ("passed", "quiz")
    search_fields = ("student__email", "student__first_name", "student__last_name")
    readonly_fields = (
        "id", "quiz", "student", "score", "total_points",
        "percentage", "passed", "started_at", "completed_at",
        "time_spent", "answers", "created_at", "updated_at",
    )


@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    list_display = ("title", "lesson", "due_date", "max_score", "allow_late", "created_at")
    list_filter = ("allow_late",)
    search_fields = ("title", "description")
    inlines = [AssignmentSubmissionInline]
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(AssignmentSubmission)
class AssignmentSubmissionAdmin(admin.ModelAdmin):
    list_display = (
        "student", "assignment", "score",
        "graded_by", "submitted_at", "graded_at",
    )
    list_filter = ("graded_at",)
    search_fields = ("student__email", "assignment__title")
    readonly_fields = ("id", "submitted_at", "created_at", "updated_at")
