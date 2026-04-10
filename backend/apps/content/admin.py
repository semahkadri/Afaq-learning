from django.contrib import admin

from .models import VideoAsset


@admin.register(VideoAsset)
class VideoAssetAdmin(admin.ModelAdmin):
    list_display = ["lesson", "status", "duration", "file_size", "processed_at"]
    list_filter = ["status"]
    search_fields = ["lesson__title"]
