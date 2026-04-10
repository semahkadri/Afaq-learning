"""Serializers for the courses app."""

from decimal import Decimal

from rest_framework import serializers

from apps.courses.models import Category, Chapter, Course, Lesson, Level, Resource, Section


# ──────────────────────────────────────────────
# Taxonomy Serializers
# ──────────────────────────────────────────────

class CategorySerializer(serializers.ModelSerializer):
    course_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "name_ar",
            "slug",
            "icon",
            "description",
            "order",
            "is_active",
            "course_count",
        ]
        read_only_fields = ["id", "slug", "course_count"]

    def get_course_count(self, obj):
        return getattr(obj, "course_count", 0)


class LevelSerializer(serializers.ModelSerializer):
    course_count = serializers.SerializerMethodField()

    class Meta:
        model = Level
        fields = [
            "id",
            "name",
            "name_ar",
            "slug",
            "order",
            "description",
            "is_active",
            "course_count",
        ]
        read_only_fields = ["id", "slug", "course_count"]

    def get_course_count(self, obj):
        return getattr(obj, "course_count", 0)


class SectionSerializer(serializers.ModelSerializer):
    level_name = serializers.CharField(source="level.name", read_only=True)
    course_count = serializers.SerializerMethodField()

    class Meta:
        model = Section
        fields = [
            "id",
            "name",
            "name_ar",
            "slug",
            "level",
            "level_name",
            "description",
            "is_active",
            "course_count",
        ]
        read_only_fields = ["id", "slug", "course_count"]

    def get_course_count(self, obj):
        return getattr(obj, "course_count", 0)


# ──────────────────────────────────────────────
# Resource Serializer
# ──────────────────────────────────────────────

class ResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resource
        fields = [
            "id",
            "lesson",
            "title",
            "file",
            "file_type",
            "file_size",
            "download_count",
            "created_at",
        ]
        read_only_fields = ["id", "file_type", "file_size", "download_count", "created_at"]


class ResourceListSerializer(serializers.ModelSerializer):
    """Condensed resource serializer for nesting inside lessons."""

    class Meta:
        model = Resource
        fields = [
            "id",
            "title",
            "file",
            "file_type",
            "file_size",
        ]
        read_only_fields = fields


# ──────────────────────────────────────────────
# Lesson Serializers
# ──────────────────────────────────────────────

class LessonSerializer(serializers.ModelSerializer):
    resources = ResourceListSerializer(many=True, read_only=True)

    class Meta:
        model = Lesson
        fields = [
            "id",
            "chapter",
            "title",
            "title_ar",
            "slug",
            "lesson_type",
            "order",
            "duration",
            "video_url",
            "video_file",
            "content_text",
            "is_free_preview",
            "is_downloadable",
            "resources",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "slug", "created_at", "updated_at"]


class LessonListSerializer(serializers.ModelSerializer):
    """Condensed lesson serializer for nesting inside chapters (public view)."""

    class Meta:
        model = Lesson
        fields = [
            "id",
            "title",
            "title_ar",
            "slug",
            "lesson_type",
            "order",
            "duration",
            "is_free_preview",
        ]
        read_only_fields = fields


# ──────────────────────────────────────────────
# Chapter Serializers
# ──────────────────────────────────────────────

class ChapterSerializer(serializers.ModelSerializer):
    lessons = LessonSerializer(many=True, read_only=True)
    lesson_count = serializers.SerializerMethodField()
    total_duration = serializers.SerializerMethodField()

    class Meta:
        model = Chapter
        fields = [
            "id",
            "course",
            "title",
            "title_ar",
            "order",
            "description",
            "is_free_preview",
            "lessons",
            "lesson_count",
            "total_duration",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "lesson_count", "total_duration", "created_at", "updated_at"]

    def get_lesson_count(self, obj):
        return obj.lessons.count()

    def get_total_duration(self, obj):
        return sum(lesson.duration for lesson in obj.lessons.all())


class ChapterListSerializer(serializers.ModelSerializer):
    """Condensed chapter serializer for course detail (public view)."""

    lessons = LessonListSerializer(many=True, read_only=True)
    lesson_count = serializers.SerializerMethodField()
    total_duration = serializers.SerializerMethodField()

    class Meta:
        model = Chapter
        fields = [
            "id",
            "title",
            "title_ar",
            "order",
            "description",
            "is_free_preview",
            "lessons",
            "lesson_count",
            "total_duration",
        ]
        read_only_fields = fields

    def get_lesson_count(self, obj):
        return obj.lessons.count()

    def get_total_duration(self, obj):
        return sum(lesson.duration for lesson in obj.lessons.all())


# ──────────────────────────────────────────────
# Instructor Info (nested read-only)
# ──────────────────────────────────────────────

class InstructorInfoSerializer(serializers.Serializer):
    """Read-only serializer for displaying instructor info in course listings."""

    id = serializers.UUIDField(read_only=True)
    first_name = serializers.CharField(read_only=True)
    last_name = serializers.CharField(read_only=True)
    email = serializers.EmailField(read_only=True)

    class Meta:
        fields = ["id", "first_name", "last_name", "email"]


# ──────────────────────────────────────────────
# Course Serializers
# ──────────────────────────────────────────────

class CourseListSerializer(serializers.ModelSerializer):
    """Condensed course serializer for listing pages."""

    instructor_name = serializers.SerializerMethodField()
    category_name = serializers.CharField(source="category.name", read_only=True, default="")
    level_name = serializers.CharField(source="level.name", read_only=True, default="")
    effective_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    discount_percentage = serializers.IntegerField(read_only=True)

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "title_ar",
            "slug",
            "thumbnail",
            "instructor",
            "instructor_name",
            "category",
            "category_name",
            "level",
            "level_name",
            "price",
            "discount_price",
            "effective_price",
            "discount_percentage",
            "is_free",
            "status",
            "language",
            "total_duration",
            "total_lessons",
            "enrollment_count",
            "rating_avg",
            "rating_count",
            "is_featured",
            "published_at",
            "created_at",
        ]
        read_only_fields = fields

    def get_instructor_name(self, obj):
        if obj.instructor:
            first = obj.instructor.first_name or ""
            last = obj.instructor.last_name or ""
            full = f"{first} {last}".strip()
            return full or str(obj.instructor.email)
        return ""


class CourseDetailSerializer(serializers.ModelSerializer):
    """Full course detail serializer with nested chapters and lessons."""

    instructor_info = InstructorInfoSerializer(source="instructor", read_only=True)
    category_info = CategorySerializer(source="category", read_only=True)
    level_info = LevelSerializer(source="level", read_only=True)
    section_info = SectionSerializer(source="section", read_only=True)
    chapters = ChapterListSerializer(many=True, read_only=True)
    effective_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    discount_percentage = serializers.IntegerField(read_only=True)

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "title_ar",
            "slug",
            "description",
            "description_ar",
            "thumbnail",
            "preview_video",
            "instructor",
            "instructor_info",
            "category",
            "category_info",
            "level",
            "level_info",
            "section",
            "section_info",
            "price",
            "discount_price",
            "effective_price",
            "discount_percentage",
            "is_free",
            "status",
            "language",
            "objectives",
            "prerequisites",
            "total_duration",
            "total_lessons",
            "enrollment_count",
            "rating_avg",
            "rating_count",
            "is_featured",
            "published_at",
            "chapters",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


class CourseCreateUpdateSerializer(serializers.ModelSerializer):
    """Serializer for creating and updating courses (instructor/admin)."""

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "title_ar",
            "slug",
            "description",
            "description_ar",
            "thumbnail",
            "preview_video",
            "category",
            "level",
            "section",
            "price",
            "discount_price",
            "is_free",
            "status",
            "language",
            "objectives",
            "prerequisites",
            "is_featured",
        ]
        read_only_fields = ["id", "slug"]

    def validate_price(self, value):
        if value < Decimal("0.00"):
            raise serializers.ValidationError("Price cannot be negative.")
        return value

    def validate_discount_price(self, value):
        if value is not None and value < Decimal("0.00"):
            raise serializers.ValidationError("Discount price cannot be negative.")
        return value

    def validate(self, attrs):
        price = attrs.get("price", getattr(self.instance, "price", Decimal("0.00")))
        discount_price = attrs.get(
            "discount_price",
            getattr(self.instance, "discount_price", None),
        )
        if discount_price is not None and discount_price >= price:
            raise serializers.ValidationError(
                {"discount_price": "Discount price must be less than the regular price."}
            )

        # Instructors cannot directly publish; they can submit for review
        request = self.context.get("request")
        if request and hasattr(request, "user"):
            user = request.user
            new_status = attrs.get("status")
            if new_status == Course.Status.PUBLISHED and user.role != "admin":
                raise serializers.ValidationError(
                    {"status": "Only admins can publish courses. Submit for review instead."}
                )

        # Validate section belongs to the selected level
        level = attrs.get("level", getattr(self.instance, "level", None))
        section = attrs.get("section", getattr(self.instance, "section", None))
        if section and level and section.level != level:
            raise serializers.ValidationError(
                {"section": "The selected section does not belong to the chosen level."}
            )

        return attrs

    def create(self, validated_data):
        request = self.context.get("request")
        if request and hasattr(request, "user"):
            validated_data["instructor"] = request.user
        return super().create(validated_data)


class InstructorCourseSerializer(serializers.ModelSerializer):
    """Serializer for an instructor viewing their own courses (management view)."""

    category_name = serializers.CharField(source="category.name", read_only=True, default="")
    level_name = serializers.CharField(source="level.name", read_only=True, default="")
    chapter_count = serializers.SerializerMethodField()
    effective_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "title_ar",
            "slug",
            "thumbnail",
            "category",
            "category_name",
            "level",
            "level_name",
            "price",
            "discount_price",
            "effective_price",
            "is_free",
            "status",
            "language",
            "total_duration",
            "total_lessons",
            "enrollment_count",
            "rating_avg",
            "rating_count",
            "is_featured",
            "chapter_count",
            "published_at",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields

    def get_chapter_count(self, obj):
        return obj.chapters.count()
