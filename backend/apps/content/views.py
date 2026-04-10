"""Content delivery views."""

from datetime import timedelta

from django.utils import timezone
from rest_framework import generics, parsers, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from core.permissions import IsInstructorOrAdmin

from .models import VideoAsset
from .serializers import VideoAssetSerializer, VideoUploadSerializer
from .tasks import process_video_upload


class VideoUploadView(APIView):
    """Upload a video file for a lesson."""

    permission_classes = [permissions.IsAuthenticated, IsInstructorOrAdmin]
    parser_classes = [parsers.MultiPartParser]

    def post(self, request):
        serializer = VideoUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        video_file = serializer.validated_data["file"]
        lesson_id = serializer.validated_data["lesson_id"]

        video_asset, created = VideoAsset.objects.get_or_create(
            lesson_id=lesson_id,
            defaults={
                "original_file": video_file,
                "file_size": video_file.size,
                "status": "pending",
            },
        )

        if not created:
            video_asset.original_file = video_file
            video_asset.file_size = video_file.size
            video_asset.status = "pending"
            video_asset.save()

        process_video_upload.delay(str(video_asset.id))

        return Response(
            VideoAssetSerializer(video_asset).data,
            status=status.HTTP_201_CREATED,
        )


class VideoStreamView(APIView):
    """Get a signed, time-limited URL for video streaming."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, lesson_id):
        try:
            video_asset = VideoAsset.objects.get(lesson_id=lesson_id, status="ready")
        except VideoAsset.DoesNotExist:
            return Response(
                {"message": "Video not available."},
                status=status.HTTP_404_NOT_FOUND,
            )

        # In production, generate a signed URL from S3/CDN
        # For now, return the HLS master URL with an expiry
        expires_at = timezone.now() + timedelta(hours=4)

        data = {
            "url": video_asset.hls_master_url or video_asset.original_file.url,
            "expires_at": expires_at,
        }

        return Response(data)


class VideoAssetDetailView(generics.RetrieveAPIView):
    """Get video asset details."""

    serializer_class = VideoAssetSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = "lesson_id"

    def get_queryset(self):
        return VideoAsset.objects.all()
