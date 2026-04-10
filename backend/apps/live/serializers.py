"""Live session serializers."""

from rest_framework import serializers

from .models import LiveAttendance, LiveSession


class LiveSessionSerializer(serializers.ModelSerializer):
    instructor_name = serializers.SerializerMethodField()
    course_title = serializers.CharField(source="course.title", read_only=True)
    attendee_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = LiveSession
        fields = [
            "id", "course", "course_title", "instructor", "instructor_name",
            "title", "description", "scheduled_at", "duration_minutes",
            "status", "recording_url", "max_participants", "room_id",
            "attendee_count", "started_at", "ended_at", "created_at",
        ]
        read_only_fields = ["id", "room_id", "started_at", "ended_at", "created_at"]

    def get_instructor_name(self, obj):
        return f"{obj.instructor.first_name} {obj.instructor.last_name}"


class LiveSessionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = LiveSession
        fields = [
            "course", "title", "description", "scheduled_at",
            "duration_minutes", "max_participants",
        ]


class LiveAttendanceSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = LiveAttendance
        fields = ["id", "user", "user_name", "joined_at", "left_at", "duration_seconds"]

    def get_user_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}"
