"""Analytics serializers."""

from rest_framework import serializers

from .models import CourseMetric, PlatformMetric


class PlatformMetricSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlatformMetric
        fields = "__all__"


class CourseMetricSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source="course.title", read_only=True)

    class Meta:
        model = CourseMetric
        fields = "__all__"


class DashboardSerializer(serializers.Serializer):
    total_users = serializers.IntegerField()
    total_courses = serializers.IntegerField()
    total_enrollments = serializers.IntegerField()
    total_revenue = serializers.DecimalField(max_digits=12, decimal_places=2)
    new_users_today = serializers.IntegerField()
    new_enrollments_today = serializers.IntegerField()
    revenue_today = serializers.DecimalField(max_digits=12, decimal_places=2)
    active_users_today = serializers.IntegerField()
    top_courses = serializers.ListField()
    revenue_chart = serializers.ListField()
    enrollment_chart = serializers.ListField()
