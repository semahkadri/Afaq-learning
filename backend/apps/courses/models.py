"""Models for the courses app."""

from decimal import Decimal

from django.conf import settings
from django.core.validators import FileExtensionValidator, MinValueValidator
from django.db import models
from django.utils import timezone

from core.models import BaseModel, SoftDeleteModel
from core.utils import generate_unique_slug


class Category(BaseModel):
    """Course category (e.g., Programming, Design, Mathematics)."""

    name = models.CharField(max_length=150)
    name_ar = models.CharField(max_length=150, blank=True, default="")
    slug = models.SlugField(max_length=200, unique=True, allow_unicode=True)
    icon = models.CharField(
        max_length=100,
        blank=True,
        default="",
        help_text="Icon class name or emoji for the category.",
    )
    description = models.TextField(blank=True, default="")
    order = models.PositiveIntegerField(default=0, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        verbose_name = "Category"
        verbose_name_plural = "Categories"
        ordering = ["order", "name"]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(Category, self.name)
        super().save(*args, **kwargs)


class Level(BaseModel):
    """Difficulty level (e.g., Beginner, Intermediate, Advanced)."""

    name = models.CharField(max_length=100)
    name_ar = models.CharField(max_length=100, blank=True, default="")
    slug = models.SlugField(max_length=150, unique=True, allow_unicode=True)
    order = models.PositiveIntegerField(default=0, db_index=True)
    description = models.TextField(blank=True, default="")
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        verbose_name = "Level"
        verbose_name_plural = "Levels"
        ordering = ["order", "name"]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(Level, self.name)
        super().save(*args, **kwargs)


class Section(BaseModel):
    """
    Academic section within a level (e.g., Science, Literature).
    Represents Tunisian educational sections like '3eme Sciences', '2eme Lettres'.
    """

    name = models.CharField(max_length=150)
    name_ar = models.CharField(max_length=150, blank=True, default="")
    slug = models.SlugField(max_length=200, unique=True, allow_unicode=True)
    level = models.ForeignKey(
        Level,
        on_delete=models.CASCADE,
        related_name="sections",
    )
    description = models.TextField(blank=True, default="")
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        verbose_name = "Section"
        verbose_name_plural = "Sections"
        ordering = ["level__order", "name"]

    def __str__(self):
        return f"{self.level.name} - {self.name}"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(Section, self.name)
        super().save(*args, **kwargs)


class Course(SoftDeleteModel):
    """Main course model."""

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        REVIEW = "review", "Under Review"
        PUBLISHED = "published", "Published"
        ARCHIVED = "archived", "Archived"

    class Language(models.TextChoices):
        ARABIC = "ar", "Arabic"
        FRENCH = "fr", "French"
        ENGLISH = "en", "English"

    # Core fields
    title = models.CharField(max_length=300)
    title_ar = models.CharField(max_length=300, blank=True, default="")
    slug = models.SlugField(max_length=350, unique=True, allow_unicode=True)
    description = models.TextField(blank=True, default="")
    description_ar = models.TextField(blank=True, default="")

    # Media
    thumbnail = models.ImageField(
        upload_to="courses/thumbnails/%Y/%m/",
        blank=True,
        null=True,
        validators=[
            FileExtensionValidator(allowed_extensions=["jpg", "jpeg", "png", "webp"]),
        ],
    )
    preview_video = models.URLField(
        max_length=500,
        blank=True,
        default="",
        help_text="URL to a preview/intro video for the course.",
    )

    # Relations
    instructor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="courses_taught",
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="courses",
    )
    level = models.ForeignKey(
        Level,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="courses",
    )
    section = models.ForeignKey(
        Section,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="courses",
    )

    # Pricing
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    discount_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    is_free = models.BooleanField(default=False, db_index=True)

    # Status & visibility
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.DRAFT,
        db_index=True,
    )
    language = models.CharField(
        max_length=5,
        choices=Language.choices,
        default=Language.ARABIC,
    )

    # Structured data
    objectives = models.JSONField(
        default=list,
        blank=True,
        help_text="List of learning objectives for the course.",
    )
    prerequisites = models.JSONField(
        default=list,
        blank=True,
        help_text="List of prerequisites for taking the course.",
    )

    # Aggregated stats (denormalized for performance)
    total_duration = models.PositiveIntegerField(
        default=0,
        help_text="Total duration of all lessons in seconds.",
    )
    total_lessons = models.PositiveIntegerField(default=0)
    enrollment_count = models.PositiveIntegerField(default=0, db_index=True)
    rating_avg = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=Decimal("0.00"),
    )
    rating_count = models.PositiveIntegerField(default=0)

    # Featured & publishing
    is_featured = models.BooleanField(default=False, db_index=True)
    published_at = models.DateTimeField(null=True, blank=True, db_index=True)

    class Meta:
        verbose_name = "Course"
        verbose_name_plural = "Courses"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "is_featured"]),
            models.Index(fields=["category", "status"]),
            models.Index(fields=["instructor", "status"]),
            models.Index(fields=["level", "section"]),
        ]

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(Course, self.title)
        # Auto-set is_free based on price
        if self.price == Decimal("0.00"):
            self.is_free = True
        # Set published_at when publishing
        if self.status == self.Status.PUBLISHED and not self.published_at:
            self.published_at = timezone.now()
        super().save(*args, **kwargs)

    @property
    def effective_price(self):
        """Return the discount price if set, otherwise the regular price."""
        if self.discount_price is not None and self.discount_price < self.price:
            return self.discount_price
        return self.price

    @property
    def discount_percentage(self):
        """Calculate the discount percentage."""
        if (
            self.discount_price is not None
            and self.price > Decimal("0.00")
            and self.discount_price < self.price
        ):
            return int(
                ((self.price - self.discount_price) / self.price) * 100
            )
        return 0


class Chapter(BaseModel):
    """A chapter (module/section) within a course."""

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="chapters",
    )
    title = models.CharField(max_length=300)
    title_ar = models.CharField(max_length=300, blank=True, default="")
    order = models.PositiveIntegerField(default=0, db_index=True)
    description = models.TextField(blank=True, default="")
    is_free_preview = models.BooleanField(
        default=False,
        help_text="If True, all lessons in this chapter are available for free preview.",
    )

    class Meta:
        verbose_name = "Chapter"
        verbose_name_plural = "Chapters"
        ordering = ["order"]
        unique_together = [("course", "order")]

    def __str__(self):
        return f"{self.course.title} - Ch{self.order}: {self.title}"


class Lesson(BaseModel):
    """A single lesson within a chapter."""

    class LessonType(models.TextChoices):
        VIDEO = "video", "Video"
        TEXT = "text", "Text"
        QUIZ = "quiz", "Quiz"
        LIVE = "live", "Live Session"
        RESOURCE = "resource", "Resource"

    chapter = models.ForeignKey(
        Chapter,
        on_delete=models.CASCADE,
        related_name="lessons",
    )
    title = models.CharField(max_length=300)
    title_ar = models.CharField(max_length=300, blank=True, default="")
    slug = models.SlugField(max_length=350, allow_unicode=True)
    lesson_type = models.CharField(
        max_length=20,
        choices=LessonType.choices,
        default=LessonType.VIDEO,
    )
    order = models.PositiveIntegerField(default=0, db_index=True)

    # Content fields
    duration = models.PositiveIntegerField(
        default=0,
        help_text="Duration in seconds.",
    )
    video_url = models.URLField(
        max_length=500,
        blank=True,
        default="",
        help_text="External video URL (YouTube, Vimeo, etc.).",
    )
    video_file = models.FileField(
        upload_to="courses/videos/%Y/%m/",
        blank=True,
        null=True,
        validators=[
            FileExtensionValidator(
                allowed_extensions=["mp4", "webm", "mkv", "avi", "mov"]
            ),
        ],
    )
    content_text = models.TextField(
        blank=True,
        default="",
        help_text="Rich text content for text-based lessons.",
    )

    # Access & download
    is_free_preview = models.BooleanField(default=False)
    is_downloadable = models.BooleanField(
        default=False,
        help_text="Whether the video/content can be downloaded by enrolled students.",
    )

    class Meta:
        verbose_name = "Lesson"
        verbose_name_plural = "Lessons"
        ordering = ["order"]
        unique_together = [("chapter", "order")]

    def __str__(self):
        return f"{self.chapter.course.title} - {self.title}"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(Lesson, self.title)
        super().save(*args, **kwargs)


class Resource(BaseModel):
    """Downloadable resource attached to a lesson."""

    lesson = models.ForeignKey(
        Lesson,
        on_delete=models.CASCADE,
        related_name="resources",
    )
    title = models.CharField(max_length=300)
    file = models.FileField(
        upload_to="courses/resources/%Y/%m/",
        validators=[
            FileExtensionValidator(
                allowed_extensions=[
                    "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx",
                    "zip", "rar", "txt", "csv", "jpg", "jpeg", "png",
                    "mp3", "mp4", "py", "ipynb",
                ]
            ),
        ],
    )
    file_type = models.CharField(
        max_length=50,
        blank=True,
        default="",
        help_text="MIME type or extension of the file.",
    )
    file_size = models.PositiveIntegerField(
        default=0,
        help_text="File size in bytes.",
    )
    download_count = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Resource"
        verbose_name_plural = "Resources"
        ordering = ["title"]

    def __str__(self):
        return f"{self.lesson.title} - {self.title}"

    def save(self, *args, **kwargs):
        if self.file and not self.file_type:
            self.file_type = self.file.name.rsplit(".", 1)[-1] if "." in self.file.name else ""
        if self.file and not self.file_size:
            try:
                self.file_size = self.file.size
            except (OSError, AttributeError):
                pass
        super().save(*args, **kwargs)
