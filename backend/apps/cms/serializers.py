"""CMS serializers."""

from rest_framework import serializers

from .models import Article, FAQ, PlatformSetting, StaticPage, Testimonial


class ArticleListSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = [
            "id", "title", "title_ar", "slug", "excerpt", "thumbnail",
            "author_name", "category", "tags", "is_featured",
            "view_count", "published_at",
        ]

    def get_author_name(self, obj):
        if obj.author:
            return f"{obj.author.first_name} {obj.author.last_name}"
        return ""


class ArticleDetailSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = [
            "id", "title", "title_ar", "slug", "content", "excerpt",
            "thumbnail", "author_name", "category", "tags", "status",
            "is_featured", "view_count", "published_at", "created_at",
        ]

    def get_author_name(self, obj):
        if obj.author:
            return f"{obj.author.first_name} {obj.author.last_name}"
        return ""


class FAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = ["id", "question", "question_ar", "answer", "answer_ar", "category", "order"]


class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = [
            "id", "student_name", "student_avatar", "content",
            "video_url", "rating", "is_featured", "order",
        ]


class StaticPageSerializer(serializers.ModelSerializer):
    class Meta:
        model = StaticPage
        fields = ["id", "title", "title_ar", "slug", "content", "content_ar"]


class PlatformSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlatformSetting
        fields = ["key", "value", "description"]
