from django.contrib import admin

from .models import Conversation, DirectMessage, ForumPost, ForumThread, Review


@admin.register(ForumThread)
class ForumThreadAdmin(admin.ModelAdmin):
    list_display = ["title", "author", "course", "reply_count", "is_pinned", "is_locked", "created_at"]
    list_filter = ["is_pinned", "is_locked", "created_at"]
    search_fields = ["title", "author__email"]


@admin.register(ForumPost)
class ForumPostAdmin(admin.ModelAdmin):
    list_display = ["thread", "author", "is_instructor_answer", "upvote_count", "is_flagged", "created_at"]
    list_filter = ["is_instructor_answer", "is_flagged"]


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ["course", "user", "rating", "is_approved", "created_at"]
    list_filter = ["rating", "is_approved"]
    search_fields = ["user__email", "course__title"]


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ["id", "last_message_at"]


@admin.register(DirectMessage)
class DirectMessageAdmin(admin.ModelAdmin):
    list_display = ["sender", "conversation", "is_read", "created_at"]
    list_filter = ["is_read"]
