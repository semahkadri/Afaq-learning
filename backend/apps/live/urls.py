"""Live session URL configuration."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"live-sessions", views.LiveSessionViewSet, basename="live-session")
router.register(r"instructor/live-sessions", views.InstructorLiveSessionViewSet, basename="instructor-live-session")

urlpatterns = [
    path("", include(router.urls)),
]
