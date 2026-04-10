"""CMS views."""

from django.db.models import F
from rest_framework import generics, permissions, viewsets
from rest_framework.response import Response

from .models import Article, FAQ, PlatformSetting, StaticPage, Testimonial
from .serializers import (
    ArticleDetailSerializer,
    ArticleListSerializer,
    FAQSerializer,
    PlatformSettingSerializer,
    StaticPageSerializer,
    TestimonialSerializer,
)


class ArticleListView(generics.ListAPIView):
    """List published articles."""

    serializer_class = ArticleListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Article.objects.filter(status="published").select_related("author")
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category=category)
        featured = self.request.query_params.get("featured")
        if featured == "true":
            qs = qs.filter(is_featured=True)
        return qs


class ArticleDetailView(generics.RetrieveAPIView):
    """Retrieve article by slug."""

    serializer_class = ArticleDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return Article.objects.filter(status="published").select_related("author")

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        Article.objects.filter(pk=instance.pk).update(view_count=F("view_count") + 1)
        serializer = self.get_serializer(instance)
        return Response(serializer.data)


class FAQListView(generics.ListAPIView):
    """List active FAQs."""

    serializer_class = FAQSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = FAQ.objects.filter(is_active=True)
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category=category)
        return qs


class TestimonialListView(generics.ListAPIView):
    """List active testimonials."""

    serializer_class = TestimonialSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Testimonial.objects.filter(is_active=True)


class StaticPageDetailView(generics.RetrieveAPIView):
    """Retrieve static page by slug."""

    serializer_class = StaticPageSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return StaticPage.objects.filter(is_published=True)
