"""Content delivery URL configuration."""

from django.urls import path

from . import views

urlpatterns = [
    path("videos/upload/", views.VideoUploadView.as_view(), name="video-upload"),
    path("lessons/<uuid:lesson_id>/video-url/", views.VideoStreamView.as_view(), name="video-stream"),
    path("videos/<uuid:lesson_id>/", views.VideoAssetDetailView.as_view(), name="video-detail"),
]
