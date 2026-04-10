"""Community URL configuration."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"forum/threads", views.ForumThreadViewSet, basename="forum-thread")
router.register(r"forum/posts", views.ForumPostViewSet, basename="forum-post")
router.register(r"reviews", views.ReviewViewSet, basename="review")
router.register(r"conversations", views.ConversationViewSet, basename="conversation")

urlpatterns = [
    path("", include(router.urls)),
]
