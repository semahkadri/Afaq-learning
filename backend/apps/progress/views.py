"""Progress tracking views."""

from datetime import timedelta

from django.db import models
from django.db.models import Sum
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from core.permissions import IsStudent

from .models import Bookmark, Enrollment, LessonProgress, Note, UserStreak, Wishlist
from .serializers import (
    BookmarkSerializer,
    EnrollmentSerializer,
    LessonProgressSerializer,
    LessonProgressUpdateSerializer,
    NoteSerializer,
    StudentDashboardSerializer,
    WishlistSerializer,
)


class EnrollmentViewSet(viewsets.ReadOnlyModelViewSet):
    """List enrolled courses for the current student."""

    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Enrollment.objects.filter(
            student=self.request.user, is_active=True
        ).select_related("course", "course__instructor")

    @action(detail=True, methods=["get"])
    def progress(self, request, pk=None):
        """Get detailed lesson progress for an enrollment."""
        enrollment = self.get_object()
        progress = LessonProgress.objects.filter(enrollment=enrollment).select_related("lesson")
        serializer = LessonProgressSerializer(progress, many=True)
        return Response(serializer.data)


class LessonProgressView(generics.GenericAPIView):
    """Update progress for a lesson."""

    serializer_class = LessonProgressUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, lesson_id):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        enrollment = Enrollment.objects.filter(
            student=request.user,
            course__chapters__lessons__id=lesson_id,
            is_active=True,
        ).first()

        if not enrollment:
            return Response(
                {"message": "You are not enrolled in this course."},
                status=status.HTTP_403_FORBIDDEN,
            )

        progress, created = LessonProgress.objects.get_or_create(
            enrollment=enrollment,
            lesson_id=lesson_id,
        )

        if "video_position" in serializer.validated_data:
            progress.video_position = serializer.validated_data["video_position"]

        if "time_spent" in serializer.validated_data:
            progress.time_spent += serializer.validated_data["time_spent"]

        if serializer.validated_data.get("is_completed"):
            progress.mark_complete()
        else:
            progress.save()

        # Record streak
        today = timezone.now().date()
        streak, streak_created = UserStreak.objects.get_or_create(
            user=request.user,
            date=today,
            defaults={"activity_count": 1},
        )
        if not streak_created:
            streak.activity_count = models.F("activity_count") + 1
            streak.save(update_fields=["activity_count"])

        return Response(LessonProgressSerializer(progress).data)


class BookmarkViewSet(viewsets.ModelViewSet):
    """Manage user bookmarks."""

    serializer_class = BookmarkSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Bookmark.objects.filter(user=self.request.user).select_related(
            "lesson", "lesson__chapter__course"
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class NoteViewSet(viewsets.ModelViewSet):
    """Manage user notes."""

    serializer_class = NoteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = Note.objects.filter(user=self.request.user).select_related("lesson")
        lesson_id = self.request.query_params.get("lesson")
        if lesson_id:
            qs = qs.filter(lesson_id=lesson_id)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class WishlistViewSet(viewsets.ModelViewSet):
    """Manage user wishlist."""

    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = "course_id"

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user).select_related("course")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        course_id = kwargs.get("course_id")
        Wishlist.objects.filter(user=request.user, course_id=course_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class StudentDashboardView(generics.GenericAPIView):
    """Get student dashboard data."""

    permission_classes = [permissions.IsAuthenticated, IsStudent]

    def get(self, request):
        user = request.user
        enrollments = Enrollment.objects.filter(student=user, is_active=True)

        total_time = LessonProgress.objects.filter(
            enrollment__student=user
        ).aggregate(total=Sum("time_spent"))["total"] or 0

        today = timezone.now().date()
        streak_days = 0
        check_date = today
        while UserStreak.objects.filter(user=user, date=check_date).exists():
            streak_days += 1
            check_date -= timedelta(days=1)

        xp = 0
        if hasattr(user, "student_profile"):
            xp = user.student_profile.xp_points

        data = {
            "enrolled_courses_count": enrollments.count(),
            "completed_courses_count": enrollments.filter(completed_at__isnull=False).count(),
            "in_progress_courses_count": enrollments.filter(
                completed_at__isnull=True, progress_pct__gt=0
            ).count(),
            "total_time_spent": total_time,
            "current_streak": streak_days,
            "xp_points": xp,
            "recent_activity": EnrollmentSerializer(
                enrollments.order_by("-last_accessed")[:5], many=True
            ).data,
            "upcoming_live_sessions": [],
        }

        return Response(data)
