"""Content delivery serializers."""

from rest_framework import serializers

from .models import VideoAsset


class VideoAssetSerializer(serializers.ModelSerializer):
    class Meta:
        model = VideoAsset
        fields = [
            "id", "lesson", "status", "duration", "file_size",
            "hls_master_url", "hls_720p_url", "hls_1080p_url", "hls_480p_url",
            "thumbnail", "subtitles_url", "processed_at",
        ]
        read_only_fields = [
            "id", "status", "duration", "file_size",
            "hls_master_url", "hls_720p_url", "hls_1080p_url", "hls_480p_url",
            "thumbnail", "processed_at",
        ]


class VideoUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    lesson_id = serializers.UUIDField()

    def validate_file(self, value):
        max_size = 2 * 1024 * 1024 * 1024  # 2GB
        if value.size > max_size:
            raise serializers.ValidationError("File size exceeds 2GB limit.")

        allowed_types = ["video/mp4", "video/mpeg", "video/quicktime", "video/webm"]
        if value.content_type not in allowed_types:
            raise serializers.ValidationError("Unsupported video format.")

        return value


class SignedVideoURLSerializer(serializers.Serializer):
    url = serializers.URLField()
    expires_at = serializers.DateTimeField()
