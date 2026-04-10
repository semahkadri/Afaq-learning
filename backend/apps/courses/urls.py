"""URL configuration for the courses app."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.courses.views import (
    CategoryViewSet,
    ChapterViewSet,
    CourseViewSet,
    InstructorCourseViewSet,
    LessonViewSet,
    LevelViewSet,
    ResourceViewSet,
    SectionViewSet,
)

# ──────────────────────────────────────────────
# Main router
# ──────────────────────────────────────────────
router = DefaultRouter()
router.register(r"categories", CategoryViewSet, basename="category")
router.register(r"levels", LevelViewSet, basename="level")
router.register(r"sections", SectionViewSet, basename="section")
router.register(r"courses", CourseViewSet, basename="course")
router.register(r"instructor/courses", InstructorCourseViewSet, basename="instructor-course")

# ──────────────────────────────────────────────
# Nested routes for course content management
# ──────────────────────────────────────────────
# Chapters within a course
chapter_list = ChapterViewSet.as_view({"get": "list", "post": "create"})
chapter_detail = ChapterViewSet.as_view(
    {"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"}
)

# Lessons within a chapter
lesson_list = LessonViewSet.as_view({"get": "list", "post": "create"})
lesson_detail = LessonViewSet.as_view(
    {"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"}
)

# Resources within a lesson
resource_list = ResourceViewSet.as_view({"get": "list", "post": "create"})
resource_detail = ResourceViewSet.as_view(
    {"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"}
)

nested_urlpatterns = [
    # Chapters
    path(
        "courses/<uuid:course_pk>/chapters/",
        chapter_list,
        name="course-chapter-list",
    ),
    path(
        "courses/<uuid:course_pk>/chapters/<uuid:pk>/",
        chapter_detail,
        name="course-chapter-detail",
    ),
    # Lessons
    path(
        "courses/<uuid:course_pk>/chapters/<uuid:chapter_pk>/lessons/",
        lesson_list,
        name="chapter-lesson-list",
    ),
    path(
        "courses/<uuid:course_pk>/chapters/<uuid:chapter_pk>/lessons/<uuid:pk>/",
        lesson_detail,
        name="chapter-lesson-detail",
    ),
    # Resources
    path(
        "courses/<uuid:course_pk>/chapters/<uuid:chapter_pk>/lessons/<uuid:lesson_pk>/resources/",
        resource_list,
        name="lesson-resource-list",
    ),
    path(
        "courses/<uuid:course_pk>/chapters/<uuid:chapter_pk>/lessons/<uuid:lesson_pk>/resources/<uuid:pk>/",
        resource_detail,
        name="lesson-resource-detail",
    ),
]

urlpatterns = [
    path("", include(router.urls)),
] + nested_urlpatterns
