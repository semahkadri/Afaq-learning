"""Progress tracking serializers."""

from rest_framework import serializers

from .models import Bookmark, Enrollment, LessonProgress, Note, UserStreak, Wishlist


class EnrollmentSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source="course.title", read_only=True)
    course_thumbnail = serializers.ImageField(source="course.thumbnail", read_only=True)
    course_slug = serializers.SlugField(source="course.slug", read_only=True)
    instructor_name = serializers.SerializerMethodField()

    class Meta:
        model = Enrollment
        fields = [
            "id", "course", "course_title", "course_thumbnail", "course_slug",
            "instructor_name", "enrolled_at", "completed_at", "progress_pct",
            "last_accessed", "source", "is_active",
        ]
        read_only_fields = ["id", "enrolled_at", "completed_at", "progress_pct", "source"]

    def get_instructor_name(self, obj):
        instructor = obj.course.instructor
        return f"{instructor.first_name} {instructor.last_name}"


class LessonProgressSerializer(serializers.ModelSerializer):
    lesson_title = serializers.CharField(source="lesson.title", read_only=True)
    lesson_type = serializers.CharField(source="lesson.lesson_type", read_only=True)

    class Meta:
        model = LessonProgress
        fields = [
            "id", "lesson", "lesson_title", "lesson_type",
            "is_completed", "video_position", "time_spent",
            "completed_at", "last_accessed",
        ]
        read_only_fields = ["id", "completed_at"]


class LessonProgressUpdateSerializer(serializers.Serializer):
    is_completed = serializers.BooleanField(required=False)
    video_position = serializers.IntegerField(required=False, min_value=0)
    time_spent = serializers.IntegerField(required=False, min_value=0)


class UserStreakSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserStreak
        fields = ["id", "date", "activity_count"]
        read_only_fields = ["id"]


class BookmarkSerializer(serializers.ModelSerializer):
    lesson_title = serializers.CharField(source="lesson.title", read_only=True)
    course_title = serializers.CharField(source="lesson.chapter.course.title", read_only=True)

    class Meta:
        model = Bookmark
        fields = [
            "id", "lesson", "lesson_title", "course_title",
            "video_timestamp", "note", "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class NoteSerializer(serializers.ModelSerializer):
    lesson_title = serializers.CharField(source="lesson.title", read_only=True)

    class Meta:
        model = Note
        fields = [
            "id", "lesson", "lesson_title", "content",
            "video_timestamp", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class WishlistSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source="course.title", read_only=True)
    course_slug = serializers.SlugField(source="course.slug", read_only=True)
    course_thumbnail = serializers.ImageField(source="course.thumbnail", read_only=True)
    course_price = serializers.DecimalField(
        source="course.price", max_digits=10, decimal_places=2, read_only=True
    )

    class Meta:
        model = Wishlist
        fields = [
            "id", "course", "course_title", "course_slug",
            "course_thumbnail", "course_price", "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class StudentDashboardSerializer(serializers.Serializer):
    enrolled_courses_count = serializers.IntegerField()
    completed_courses_count = serializers.IntegerField()
    in_progress_courses_count = serializers.IntegerField()
    total_time_spent = serializers.IntegerField()
    current_streak = serializers.IntegerField()
    xp_points = serializers.IntegerField()
    recent_activity = EnrollmentSerializer(many=True)
    upcoming_live_sessions = serializers.ListField()
