"""Community serializers."""

from rest_framework import serializers

from .models import Conversation, DirectMessage, ForumPost, ForumThread, Review


class ForumPostSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    author_avatar = serializers.ImageField(source="author.avatar", read_only=True)
    author_role = serializers.CharField(source="author.role", read_only=True)
    replies = serializers.SerializerMethodField()

    class Meta:
        model = ForumPost
        fields = [
            "id", "thread", "author", "author_name", "author_avatar", "author_role",
            "parent", "content", "is_instructor_answer", "upvote_count",
            "is_flagged", "replies", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "author", "upvote_count", "is_flagged", "created_at"]

    def get_author_name(self, obj):
        return f"{obj.author.first_name} {obj.author.last_name}"

    def get_replies(self, obj):
        if obj.parent is None:
            replies = obj.replies.select_related("author").all()[:10]
            return ForumPostSerializer(replies, many=True).data
        return []


class ForumThreadSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    first_post = serializers.SerializerMethodField()

    class Meta:
        model = ForumThread
        fields = [
            "id", "course", "lesson", "author", "author_name", "title",
            "is_pinned", "is_locked", "reply_count", "last_activity_at",
            "first_post", "created_at",
        ]
        read_only_fields = ["id", "author", "reply_count", "last_activity_at", "created_at"]

    def get_author_name(self, obj):
        return f"{obj.author.first_name} {obj.author.last_name}"

    def get_first_post(self, obj):
        post = obj.posts.first()
        if post:
            return ForumPostSerializer(post).data
        return None


class ForumThreadCreateSerializer(serializers.ModelSerializer):
    content = serializers.CharField(write_only=True)

    class Meta:
        model = ForumThread
        fields = ["course", "lesson", "title", "content"]

    def create(self, validated_data):
        content = validated_data.pop("content")
        thread = ForumThread.objects.create(**validated_data)
        ForumPost.objects.create(
            thread=thread,
            author=thread.author,
            content=content,
        )
        return thread


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    user_avatar = serializers.ImageField(source="user.avatar", read_only=True)

    class Meta:
        model = Review
        fields = [
            "id", "course", "user", "user_name", "user_avatar",
            "rating", "comment", "instructor_reply", "is_approved",
            "helpful_count", "created_at", "updated_at",
        ]
        read_only_fields = [
            "id", "user", "instructor_reply", "is_approved",
            "helpful_count", "created_at", "updated_at",
        ]

    def get_user_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}"


class ConversationSerializer(serializers.ModelSerializer):
    participants_info = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ["id", "participants_info", "last_message", "unread_count", "last_message_at"]

    def get_participants_info(self, obj):
        request = self.context.get("request")
        return [
            {
                "id": str(p.id),
                "name": f"{p.first_name} {p.last_name}",
                "avatar": p.avatar.url if p.avatar else None,
            }
            for p in obj.participants.exclude(id=request.user.id)
        ]

    def get_last_message(self, obj):
        msg = obj.messages.last()
        if msg:
            return {"content": msg.content[:100], "sender_id": str(msg.sender_id), "created_at": msg.created_at}
        return None

    def get_unread_count(self, obj):
        request = self.context.get("request")
        return obj.messages.filter(is_read=False).exclude(sender=request.user).count()


class DirectMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.SerializerMethodField()

    class Meta:
        model = DirectMessage
        fields = [
            "id", "conversation", "sender", "sender_name",
            "content", "attachment", "is_read", "read_at", "created_at",
        ]
        read_only_fields = ["id", "sender", "is_read", "read_at", "created_at"]

    def get_sender_name(self, obj):
        return f"{obj.sender.first_name} {obj.sender.last_name}"
