from django.contrib import admin

from .models import Article, FAQ, PlatformSetting, StaticPage, Testimonial


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ["title", "author", "category", "status", "is_featured", "view_count", "published_at"]
    list_filter = ["status", "category", "is_featured"]
    search_fields = ["title", "content"]
    prepopulated_fields = {"slug": ("title",)}


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = ["question", "category", "order", "is_active"]
    list_filter = ["category", "is_active"]
    list_editable = ["order", "is_active"]


@admin.register(Testimonial)
class TestimonialAdmin(admin.ModelAdmin):
    list_display = ["student_name", "rating", "is_featured", "is_active", "order"]
    list_filter = ["is_featured", "is_active"]
    list_editable = ["is_featured", "is_active", "order"]


@admin.register(StaticPage)
class StaticPageAdmin(admin.ModelAdmin):
    list_display = ["title", "slug", "is_published"]
    prepopulated_fields = {"slug": ("title",)}


@admin.register(PlatformSetting)
class PlatformSettingAdmin(admin.ModelAdmin):
    list_display = ["key", "value", "description"]
    search_fields = ["key"]
