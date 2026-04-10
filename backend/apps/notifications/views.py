"""Notification views."""

from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Notification, NotificationPreference
from .serializers import NotificationPreferenceSerializer, NotificationSerializer


class NotificationListView(generics.ListAPIView):
    """List notifications for the current user."""

    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = Notification.objects.filter(user=self.request.user)
        unread_only = self.request.query_params.get("unread")
        if unread_only == "true":
            qs = qs.filter(is_read=False)
        return qs


class NotificationMarkReadView(APIView):
    """Mark notifications as read."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        notification_ids = request.data.get("ids", [])
        if notification_ids:
            Notification.objects.filter(
                user=request.user, id__in=notification_ids, is_read=False
            ).update(is_read=True, read_at=timezone.now())
        return Response({"message": "Notifications marked as read."})


class NotificationMarkAllReadView(APIView):
    """Mark all notifications as read."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        Notification.objects.filter(
            user=request.user, is_read=False
        ).update(is_read=True, read_at=timezone.now())
        return Response({"message": "All notifications marked as read."})


class NotificationPreferenceView(generics.RetrieveUpdateAPIView):
    """Get/update notification preferences."""

    serializer_class = NotificationPreferenceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        obj, _ = NotificationPreference.objects.get_or_create(user=self.request.user)
        return obj
