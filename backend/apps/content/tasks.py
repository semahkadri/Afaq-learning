"""Content processing Celery tasks."""

import logging

from celery import shared_task
from django.utils import timezone

logger = logging.getLogger(__name__)


@shared_task
def process_video_upload(video_asset_id):
    """Process uploaded video - generate HLS renditions and thumbnail."""
    from .models import VideoAsset

    try:
        video = VideoAsset.objects.get(id=video_asset_id)
    except VideoAsset.DoesNotExist:
        logger.error("VideoAsset %s not found", video_asset_id)
        return

    video.status = "processing"
    video.save(update_fields=["status"])

    try:
        # In production, this would invoke FFmpeg to:
        # 1. Transcode to HLS format
        # 2. Generate 480p, 720p, 1080p renditions
        # 3. Create master.m3u8 playlist
        # 4. Extract thumbnail at 10% mark
        # 5. Upload all segments to S3/CDN
        #
        # For now, mark as ready with the original file URL
        video.hls_master_url = video.original_file.url
        video.status = "ready"
        video.processed_at = timezone.now()
        video.save(update_fields=[
            "hls_master_url", "status", "processed_at", "updated_at"
        ])

        # Update lesson duration
        if video.lesson and video.duration:
            video.lesson.duration = video.duration
            video.lesson.save(update_fields=["duration"])

        logger.info("Video %s processed successfully", video_asset_id)

    except Exception:
        video.status = "failed"
        video.processing_error = "Video processing failed. Please try uploading again."
        video.save(update_fields=["status", "processing_error"])
        logger.exception("Failed to process video %s", video_asset_id)
