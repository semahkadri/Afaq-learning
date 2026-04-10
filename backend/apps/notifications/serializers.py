"""Notification serializers."""

from rest_framework import serializers

from .models import Notification, NotificationPreference


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ["id", "type", "title", "message", "data", "is_read", "read_at", "created_at"]
        read_only_fields = ["id", "type", "title", "message", "data", "created_at"]


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationPreference
        fields = [
            "email_course_updates", "email_promotions", "email_forum_replies",
            "email_messages", "push_new_lessons", "push_live_reminders",
            "push_quiz_results", "push_messages", "push_announcements",
        ]
