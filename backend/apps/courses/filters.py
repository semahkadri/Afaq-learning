"""Filters for the courses app."""

import django_filters
from django.db import models as db_models

from apps.courses.models import Course


class CourseFilter(django_filters.FilterSet):
    """Filter set for course listing with multiple criteria."""

    category = django_filters.UUIDFilter(field_name="category__id")
    category_slug = django_filters.CharFilter(field_name="category__slug")
    level = django_filters.UUIDFilter(field_name="level__id")
    level_slug = django_filters.CharFilter(field_name="level__slug")
    section = django_filters.UUIDFilter(field_name="section__id")
    section_slug = django_filters.CharFilter(field_name="section__slug")
    instructor = django_filters.UUIDFilter(field_name="instructor__id")

    # Price range
    price_min = django_filters.NumberFilter(
        field_name="price", lookup_expr="gte"
    )
    price_max = django_filters.NumberFilter(
        field_name="price", lookup_expr="lte"
    )
    is_free = django_filters.BooleanFilter(field_name="is_free")

    # Rating
    rating_min = django_filters.NumberFilter(
        field_name="rating_avg", lookup_expr="gte"
    )

    # Language
    language = django_filters.CharFilter(field_name="language")

    # Status
    status = django_filters.CharFilter(field_name="status")

    # Search
    search = django_filters.CharFilter(method="filter_search")

    class Meta:
        model = Course
        fields = [
            "category",
            "category_slug",
            "level",
            "level_slug",
            "section",
            "section_slug",
            "instructor",
            "price_min",
            "price_max",
            "is_free",
            "rating_min",
            "language",
            "status",
            "search",
        ]

    def filter_search(self, queryset, name, value):
        """Full-text search across title, description, and Arabic variants."""
        if not value:
            return queryset
        return queryset.filter(
            db_models.Q(title__icontains=value)
            | db_models.Q(title_ar__icontains=value)
            | db_models.Q(description__icontains=value)
            | db_models.Q(description_ar__icontains=value)
            | db_models.Q(instructor__first_name__icontains=value)
            | db_models.Q(instructor__last_name__icontains=value)
        )
