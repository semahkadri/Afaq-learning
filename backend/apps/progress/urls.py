"""Progress tracking URL configuration."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"enrollments", views.EnrollmentViewSet, basename="enrollment")
router.register(r"bookmarks", views.BookmarkViewSet, basename="bookmark")
router.register(r"notes", views.NoteViewSet, basename="note")
router.register(r"wishlist", views.WishlistViewSet, basename="wishlist")

urlpatterns = [
    path("", include(router.urls)),
    path("lessons/<uuid:lesson_id>/progress/", views.LessonProgressView.as_view(), name="lesson-progress"),
    path("dashboard/student/", views.StudentDashboardView.as_view(), name="student-dashboard"),
]
