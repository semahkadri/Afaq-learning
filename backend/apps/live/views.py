"""Live session views."""

from django.db.models import Count
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from core.permissions import IsInstructorOrAdmin

from .models import LiveAttendance, LiveSession
from .serializers import LiveAttendanceSerializer, LiveSessionCreateSerializer, LiveSessionSerializer


class LiveSessionViewSet(viewsets.ReadOnlyModelViewSet):
    """Public live session listing."""

    serializer_class = LiveSessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = LiveSession.objects.select_related(
            "course", "instructor"
        ).annotate(attendee_count=Count("attendees"))

        course = self.request.query_params.get("course")
        if course:
            qs = qs.filter(course_id=course)
        return qs

    @action(detail=False, methods=["get"])
    def upcoming(self, request):
        """List upcoming live sessions."""
        sessions = self.get_queryset().filter(
            status="scheduled", scheduled_at__gte=timezone.now()
        ).order_by("scheduled_at")[:20]
        return Response(LiveSessionSerializer(sessions, many=True).data)

    @action(detail=True, methods=["post"])
    def join(self, request, pk=None):
        """Join a live session."""
        session = self.get_object()
        if session.status != "live":
            return Response(
                {"message": "This session is not currently live."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        current_count = session.attendees.count()
        if current_count >= session.max_participants:
            return Response(
                {"message": "Session is full."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        attendance, created = LiveAttendance.objects.get_or_create(
            session=session, user=request.user,
            defaults={"joined_at": timezone.now()},
        )

        return Response({
            "room_id": session.room_id,
            "session": LiveSessionSerializer(session).data,
        })


class InstructorLiveSessionViewSet(viewsets.ModelViewSet):
    """Instructor live session management."""

    permission_classes = [permissions.IsAuthenticated, IsInstructorOrAdmin]

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return LiveSessionCreateSerializer
        return LiveSessionSerializer

    def get_queryset(self):
        return LiveSession.objects.filter(
            instructor=self.request.user
        ).select_related("course").annotate(attendee_count=Count("attendees"))

    def perform_create(self, serializer):
        serializer.save(instructor=self.request.user)

    @action(detail=True, methods=["post"])
    def start(self, request, pk=None):
        """Start a live session."""
        session = self.get_object()
        if session.status != "scheduled":
            return Response(
                {"message": "Session cannot be started."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        session.status = "live"
        session.started_at = timezone.now()
        session.save(update_fields=["status", "started_at", "updated_at"])

        from apps.notifications.tasks import create_notification
        from apps.progress.models import Enrollment

        enrolled_users = Enrollment.objects.filter(
            course=session.course, is_active=True
        ).values_list("student_id", flat=True)

        for user_id in enrolled_users:
            create_notification.delay(
                str(user_id), "live_reminder",
                f"Live session started: {session.title}",
                f"Join now: {session.title} by {session.instructor.first_name}",
                {"session_id": str(session.id), "room_id": str(session.room_id)},
            )

        return Response(LiveSessionSerializer(session).data)

    @action(detail=True, methods=["post"])
    def end(self, request, pk=None):
        """End a live session."""
        session = self.get_object()
        if session.status != "live":
            return Response(
                {"message": "Session is not live."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        session.status = "ended"
        session.ended_at = timezone.now()
        session.save(update_fields=["status", "ended_at", "updated_at"])

        # Update attendance durations
        now = timezone.now()
        for attendance in session.attendees.filter(left_at__isnull=True):
            attendance.left_at = now
            attendance.duration_seconds = int((now - attendance.joined_at).total_seconds())
            attendance.save(update_fields=["left_at", "duration_seconds"])

        return Response(LiveSessionSerializer(session).data)

    @action(detail=True, methods=["get"])
    def attendees(self, request, pk=None):
        """List attendees of a live session."""
        session = self.get_object()
        attendees = session.attendees.select_related("user").all()
        return Response(LiveAttendanceSerializer(attendees, many=True).data)
