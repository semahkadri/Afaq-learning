"""ViewSets for the courses app."""

from django.db.models import Count, Prefetch, Q
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, mixins, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from core.pagination import StandardResultsPagination
from core.permissions import IsAdmin, IsInstructorOrAdmin, IsOwnerOrAdmin

from apps.courses.filters import CourseFilter
from apps.courses.models import Category, Chapter, Course, Lesson, Level, Resource, Section
from apps.courses.serializers import (
    CategorySerializer,
    ChapterSerializer,
    CourseCreateUpdateSerializer,
    CourseDetailSerializer,
    CourseListSerializer,
    InstructorCourseSerializer,
    LessonSerializer,
    LevelSerializer,
    ResourceSerializer,
    SectionSerializer,
)


# ──────────────────────────────────────────────
# Taxonomy ViewSets (public, read-only)
# ──────────────────────────────────────────────

class CategoryViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    """List active categories."""

    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None  # Categories are few; return all at once

    def get_queryset(self):
        return (
            Category.objects.filter(is_active=True)
            .annotate(
                course_count=Count(
                    "courses",
                    filter=Q(courses__status=Course.Status.PUBLISHED, courses__is_deleted=False),
                )
            )
            .order_by("order", "name")
        )


class LevelViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    """List active levels."""

    serializer_class = LevelSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        return (
            Level.objects.filter(is_active=True)
            .annotate(
                course_count=Count(
                    "courses",
                    filter=Q(courses__status=Course.Status.PUBLISHED, courses__is_deleted=False),
                )
            )
            .order_by("order", "name")
        )


class SectionViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    """List active sections, optionally filtered by level."""

    serializer_class = SectionSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["level"]

    def get_queryset(self):
        queryset = (
            Section.objects.filter(is_active=True)
            .select_related("level")
            .annotate(
                course_count=Count(
                    "courses",
                    filter=Q(courses__status=Course.Status.PUBLISHED, courses__is_deleted=False),
                )
            )
            .order_by("level__order", "name")
        )
        # Also support filtering by level slug via query param
        level_slug = self.request.query_params.get("level_slug")
        if level_slug:
            queryset = queryset.filter(level__slug=level_slug)
        return queryset


# ──────────────────────────────────────────────
# Course ViewSet (public browsing + instructor write)
# ──────────────────────────────────────────────

class CourseViewSet(viewsets.ModelViewSet):
    """
    Public course browsing and instructor course management.

    - list / retrieve: public (only published courses)
    - create / update / partial_update / destroy: instructor or admin only
    - featured: custom action for featured courses
    - popular: custom action for popular courses
    """

    pagination_class = StandardResultsPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = CourseFilter
    search_fields = ["title", "title_ar", "description", "description_ar"]
    ordering_fields = [
        "created_at",
        "published_at",
        "price",
        "rating_avg",
        "enrollment_count",
        "total_duration",
    ]
    ordering = ["-published_at"]
    lookup_field = "slug"

    def get_permissions(self):
        if self.action in ("list", "retrieve", "featured", "popular"):
            return [permissions.AllowAny()]
        if self.action == "create":
            return [permissions.IsAuthenticated(), IsInstructorOrAdmin()]
        # update, partial_update, destroy
        return [permissions.IsAuthenticated(), IsOwnerOrAdmin()]

    def get_serializer_class(self):
        if self.action == "retrieve":
            return CourseDetailSerializer
        if self.action in ("create", "update", "partial_update"):
            return CourseCreateUpdateSerializer
        return CourseListSerializer

    def get_queryset(self):
        queryset = Course.objects.select_related(
            "instructor", "category", "level", "section"
        )

        # For public actions, only show published courses
        if self.action in ("list", "retrieve", "featured", "popular"):
            # Allow retrieve by slug for any status if the user is the instructor or admin
            if self.action == "retrieve" and self.request.user.is_authenticated:
                user = self.request.user
                if user.role == "admin":
                    # Admins can see all courses
                    return queryset
                if user.role == "instructor":
                    # Instructors can see published courses + their own
                    return queryset.filter(
                        Q(status=Course.Status.PUBLISHED) | Q(instructor=user)
                    )
            queryset = queryset.filter(status=Course.Status.PUBLISHED)

        if self.action == "retrieve":
            queryset = queryset.prefetch_related(
                Prefetch(
                    "chapters",
                    queryset=Chapter.objects.prefetch_related("lessons").order_by("order"),
                )
            )

        return queryset

    def perform_destroy(self, instance):
        """Soft-delete instead of hard delete."""
        instance.soft_delete()

    @action(detail=False, methods=["get"], url_path="featured")
    def featured(self, request):
        """Return featured published courses."""
        queryset = self.get_queryset().filter(is_featured=True)[:12]
        serializer = CourseListSerializer(queryset, many=True, context={"request": request})
        return Response(serializer.data)

    @action(detail=False, methods=["get"], url_path="popular")
    def popular(self, request):
        """Return most popular published courses by enrollment count."""
        queryset = self.get_queryset().order_by("-enrollment_count")[:12]
        serializer = CourseListSerializer(queryset, many=True, context={"request": request})
        return Response(serializer.data)


# ──────────────────────────────────────────────
# Instructor Course Management ViewSet
# ──────────────────────────────────────────────

class InstructorCourseViewSet(viewsets.ModelViewSet):
    """
    Instructor's own courses management.
    Only shows courses belonging to the requesting instructor.
    """

    permission_classes = [permissions.IsAuthenticated, IsInstructorOrAdmin]
    pagination_class = StandardResultsPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["title", "title_ar"]
    ordering_fields = ["created_at", "published_at", "enrollment_count", "status"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return CourseCreateUpdateSerializer
        if self.action == "retrieve":
            return CourseDetailSerializer
        return InstructorCourseSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = Course.objects.select_related("category", "level", "section")

        if user.role == "admin":
            return queryset

        return queryset.filter(instructor=user)

    def perform_destroy(self, instance):
        instance.soft_delete()

    @action(detail=True, methods=["post"], url_path="submit-review")
    def submit_for_review(self, request, pk=None):
        """Submit a draft course for admin review."""
        course = self.get_object()
        if course.status != Course.Status.DRAFT:
            return Response(
                {"detail": "Only draft courses can be submitted for review."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        # Validate course has at least one chapter with at least one lesson
        if not course.chapters.exists():
            return Response(
                {"detail": "Course must have at least one chapter before submission."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        has_lessons = Chapter.objects.filter(
            course=course, lessons__isnull=False
        ).exists()
        if not has_lessons:
            return Response(
                {"detail": "Course must have at least one lesson before submission."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        course.status = Course.Status.REVIEW
        course.save(update_fields=["status", "updated_at"])
        return Response(
            {"detail": "Course submitted for review."},
            status=status.HTTP_200_OK,
        )

    @action(detail=True, methods=["post"], url_path="publish")
    def publish(self, request, pk=None):
        """Admin-only: publish a course."""
        if request.user.role != "admin":
            return Response(
                {"detail": "Only admins can publish courses."},
                status=status.HTTP_403_FORBIDDEN,
            )
        course = self.get_object()
        if course.status not in (Course.Status.REVIEW, Course.Status.DRAFT):
            return Response(
                {"detail": "Only courses in review or draft can be published."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        course.status = Course.Status.PUBLISHED
        course.save(update_fields=["status", "updated_at"])
        return Response(
            {"detail": "Course published successfully."},
            status=status.HTTP_200_OK,
        )

    @action(detail=True, methods=["post"], url_path="archive")
    def archive(self, request, pk=None):
        """Archive a published course."""
        course = self.get_object()
        if course.status != Course.Status.PUBLISHED:
            return Response(
                {"detail": "Only published courses can be archived."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        course.status = Course.Status.ARCHIVED
        course.save(update_fields=["status", "updated_at"])
        return Response(
            {"detail": "Course archived successfully."},
            status=status.HTTP_200_OK,
        )


# ──────────────────────────────────────────────
# Chapter ViewSet (nested under course for instructors)
# ──────────────────────────────────────────────

class ChapterViewSet(viewsets.ModelViewSet):
    """
    CRUD for chapters within a course.
    URL pattern: /courses/<course_pk>/chapters/
    """

    serializer_class = ChapterSerializer
    permission_classes = [permissions.IsAuthenticated, IsInstructorOrAdmin]

    def get_queryset(self):
        course_pk = self.kwargs.get("course_pk")
        user = self.request.user

        queryset = Chapter.objects.select_related("course").prefetch_related("lessons")

        if course_pk:
            queryset = queryset.filter(course__id=course_pk)

        # Non-admin users can only manage their own courses' chapters
        if user.role != "admin":
            queryset = queryset.filter(course__instructor=user)

        return queryset.order_by("order")

    def perform_create(self, serializer):
        course_pk = self.kwargs.get("course_pk")
        if course_pk:
            try:
                course = Course.objects.get(pk=course_pk)
            except Course.DoesNotExist:
                from rest_framework.exceptions import NotFound
                raise NotFound("Course not found.")

            # Verify ownership
            user = self.request.user
            if user.role != "admin" and course.instructor != user:
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied("You do not own this course.")

            serializer.save(course=course)
        else:
            serializer.save()


# ──────────────────────────────────────────────
# Lesson ViewSet (nested under chapter for instructors)
# ──────────────────────────────────────────────

class LessonViewSet(viewsets.ModelViewSet):
    """
    CRUD for lessons within a chapter.
    URL pattern: /courses/<course_pk>/chapters/<chapter_pk>/lessons/
    """

    serializer_class = LessonSerializer
    permission_classes = [permissions.IsAuthenticated, IsInstructorOrAdmin]

    def get_queryset(self):
        course_pk = self.kwargs.get("course_pk")
        chapter_pk = self.kwargs.get("chapter_pk")
        user = self.request.user

        queryset = Lesson.objects.select_related("chapter", "chapter__course").prefetch_related(
            "resources"
        )

        if chapter_pk:
            queryset = queryset.filter(chapter__id=chapter_pk)
        if course_pk:
            queryset = queryset.filter(chapter__course__id=course_pk)

        if user.role != "admin":
            queryset = queryset.filter(chapter__course__instructor=user)

        return queryset.order_by("order")

    def perform_create(self, serializer):
        chapter_pk = self.kwargs.get("chapter_pk")
        if chapter_pk:
            try:
                chapter = Chapter.objects.select_related("course").get(pk=chapter_pk)
            except Chapter.DoesNotExist:
                from rest_framework.exceptions import NotFound
                raise NotFound("Chapter not found.")

            user = self.request.user
            if user.role != "admin" and chapter.course.instructor != user:
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied("You do not own this course.")

            serializer.save(chapter=chapter)
        else:
            serializer.save()


# ──────────────────────────────────────────────
# Resource ViewSet
# ──────────────────────────────────────────────

class ResourceViewSet(viewsets.ModelViewSet):
    """
    CRUD for resources attached to lessons.
    URL pattern: /courses/<course_pk>/chapters/<chapter_pk>/lessons/<lesson_pk>/resources/
    """

    serializer_class = ResourceSerializer
    permission_classes = [permissions.IsAuthenticated, IsInstructorOrAdmin]

    def get_queryset(self):
        lesson_pk = self.kwargs.get("lesson_pk")
        chapter_pk = self.kwargs.get("chapter_pk")
        course_pk = self.kwargs.get("course_pk")
        user = self.request.user

        queryset = Resource.objects.select_related(
            "lesson", "lesson__chapter", "lesson__chapter__course"
        )

        if lesson_pk:
            queryset = queryset.filter(lesson__id=lesson_pk)
        if chapter_pk:
            queryset = queryset.filter(lesson__chapter__id=chapter_pk)
        if course_pk:
            queryset = queryset.filter(lesson__chapter__course__id=course_pk)

        if user.role != "admin":
            queryset = queryset.filter(lesson__chapter__course__instructor=user)

        return queryset

    def perform_create(self, serializer):
        lesson_pk = self.kwargs.get("lesson_pk")
        if lesson_pk:
            try:
                lesson = Lesson.objects.select_related("chapter__course").get(pk=lesson_pk)
            except Lesson.DoesNotExist:
                from rest_framework.exceptions import NotFound
                raise NotFound("Lesson not found.")

            user = self.request.user
            if user.role != "admin" and lesson.chapter.course.instructor != user:
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied("You do not own this course.")

            serializer.save(lesson=lesson)
        else:
            serializer.save()
