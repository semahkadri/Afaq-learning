"""CMS models - Articles, FAQs, Testimonials, Pages."""

from django.conf import settings
from django.db import models

from core.models import BaseModel
from core.utils import generate_unique_slug


class Article(BaseModel):
    """Blog / Magazine article."""

    STATUS_CHOICES = [
        ("draft", "Draft"),
        ("published", "Published"),
    ]

    CATEGORY_CHOICES = [
        ("news", "News"),
        ("tips", "Study Tips"),
        ("guide", "Study Guide"),
        ("announcement", "Announcement"),
        ("magazine", "Magazine"),
        ("event", "Event"),
    ]

    title = models.CharField(max_length=300)
    title_ar = models.CharField(max_length=300, blank=True, default="")
    slug = models.SlugField(max_length=350, unique=True, allow_unicode=True)
    content = models.TextField()
    excerpt = models.TextField(max_length=500, blank=True, default="")
    thumbnail = models.ImageField(upload_to="articles/thumbnails/", blank=True)
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="articles",
    )
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default="news")
    tags = models.JSONField(default=list, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="draft")
    is_featured = models.BooleanField(default=False)
    view_count = models.PositiveIntegerField(default=0)
    published_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-published_at", "-created_at"]

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(Article, self.title)
        if self.status == "published" and not self.published_at:
            from django.utils import timezone
            self.published_at = timezone.now()
        super().save(*args, **kwargs)


class FAQ(BaseModel):
    """Frequently asked questions."""

    CATEGORY_CHOICES = [
        ("general", "General"),
        ("payment", "Payment"),
        ("courses", "Courses"),
        ("technical", "Technical"),
        ("account", "Account"),
    ]

    question = models.TextField()
    question_ar = models.TextField(blank=True, default="")
    answer = models.TextField()
    answer_ar = models.TextField(blank=True, default="")
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default="general")

    class Meta:
        ordering = ["order", "-created_at"]

    def __str__(self):
        return self.question[:100]


class Testimonial(BaseModel):
    """Student testimonials."""

    student_name = models.CharField(max_length=200)
    student_avatar = models.ImageField(upload_to="testimonials/", blank=True)
    content = models.TextField()
    video_url = models.URLField(blank=True, default="")
    rating = models.PositiveSmallIntegerField(default=5)
    is_featured = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "-created_at"]

    def __str__(self):
        return f"Testimonial by {self.student_name}"


class StaticPage(BaseModel):
    """Static CMS pages (About, Privacy, Terms, etc.)."""

    title = models.CharField(max_length=300)
    title_ar = models.CharField(max_length=300, blank=True, default="")
    slug = models.SlugField(max_length=350, unique=True, allow_unicode=True)
    content = models.TextField()
    content_ar = models.TextField(blank=True, default="")
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["title"]

    def __str__(self):
        return self.title


class PlatformSetting(BaseModel):
    """Key-value platform configuration."""

    key = models.CharField(max_length=100, unique=True)
    value = models.TextField()
    description = models.CharField(max_length=300, blank=True, default="")

    class Meta:
        ordering = ["key"]

    def __str__(self):
        return self.key
