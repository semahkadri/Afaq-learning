"""Community views."""

from django.db.models import F
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from core.permissions import IsInstructorOrAdmin

from .models import Conversation, DirectMessage, ForumPost, ForumThread, PostUpvote, Review
from .serializers import (
    ConversationSerializer,
    DirectMessageSerializer,
    ForumPostSerializer,
    ForumThreadCreateSerializer,
    ForumThreadSerializer,
    ReviewSerializer,
)


class ForumThreadViewSet(viewsets.ModelViewSet):
    """Forum thread management."""

    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == "create":
            return ForumThreadCreateSerializer
        return ForumThreadSerializer

    def get_queryset(self):
        qs = ForumThread.objects.select_related("author").all()
        course = self.request.query_params.get("course")
        lesson = self.request.query_params.get("lesson")
        if course:
            qs = qs.filter(course_id=course)
        if lesson:
            qs = qs.filter(lesson_id=lesson)
        return qs

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=["get", "post"])
    def posts(self, request, pk=None):
        thread = self.get_object()

        if request.method == "GET":
            posts = thread.posts.filter(parent=None).select_related("author")
            serializer = ForumPostSerializer(posts, many=True)
            return Response(serializer.data)

        if thread.is_locked:
            return Response(
                {"message": "This thread is locked."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = ForumPostSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        post = serializer.save(author=request.user, thread=thread)

        thread.reply_count = F("reply_count") + 1
        thread.last_activity_at = timezone.now()
        thread.save(update_fields=["reply_count", "last_activity_at"])

        return Response(ForumPostSerializer(post).data, status=status.HTTP_201_CREATED)


class ForumPostViewSet(viewsets.ModelViewSet):
    """Forum post management."""

    serializer_class = ForumPostSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ForumPost.objects.select_related("author").all()

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=["post"])
    def upvote(self, request, pk=None):
        post = self.get_object()
        upvote, created = PostUpvote.objects.get_or_create(user=request.user, post=post)
        if not created:
            upvote.delete()
            post.upvote_count = F("upvote_count") - 1
            post.save(update_fields=["upvote_count"])
            return Response({"upvoted": False})

        post.upvote_count = F("upvote_count") + 1
        post.save(update_fields=["upvote_count"])
        return Response({"upvoted": True})

    @action(detail=True, methods=["post"])
    def flag(self, request, pk=None):
        post = self.get_object()
        post.is_flagged = True
        post.save(update_fields=["is_flagged"])
        return Response({"flagged": True})


class ReviewViewSet(viewsets.ModelViewSet):
    """Course review management."""

    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = Review.objects.filter(is_approved=True).select_related("user")
        course = self.request.query_params.get("course")
        if course:
            qs = qs.filter(course_id=course)
        return qs

    def perform_create(self, serializer):
        review = serializer.save(user=self.request.user)
        # Update course rating
        course = review.course
        reviews = Review.objects.filter(course=course, is_approved=True)
        from django.db.models import Avg
        avg = reviews.aggregate(avg=Avg("rating"))["avg"] or 0
        course.rating_avg = round(avg, 2)
        course.rating_count = reviews.count()
        course.save(update_fields=["rating_avg", "rating_count"])

    @action(detail=True, methods=["post"], permission_classes=[IsInstructorOrAdmin])
    def reply(self, request, pk=None):
        review = self.get_object()
        review.instructor_reply = request.data.get("reply", "")
        review.save(update_fields=["instructor_reply", "updated_at"])
        return Response(ReviewSerializer(review).data)


class ConversationViewSet(viewsets.ModelViewSet):
    """Direct messaging conversations."""

    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Conversation.objects.filter(
            participants=self.request.user
        ).prefetch_related("participants")

    def create(self, request, *args, **kwargs):
        recipient_id = request.data.get("recipient_id")
        if not recipient_id:
            return Response(
                {"message": "recipient_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Check for existing conversation
        existing = Conversation.objects.filter(
            participants=request.user
        ).filter(participants=recipient_id)

        if existing.exists():
            return Response(
                ConversationSerializer(existing.first(), context={"request": request}).data
            )

        conversation = Conversation.objects.create()
        conversation.participants.add(request.user.id, recipient_id)
        return Response(
            ConversationSerializer(conversation, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["get", "post"])
    def messages(self, request, pk=None):
        conversation = self.get_object()

        if request.method == "GET":
            messages = conversation.messages.select_related("sender").all()
            # Mark as read
            messages.filter(is_read=False).exclude(sender=request.user).update(
                is_read=True, read_at=timezone.now()
            )
            serializer = DirectMessageSerializer(messages, many=True)
            return Response(serializer.data)

        serializer = DirectMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        msg = serializer.save(sender=request.user, conversation=conversation)

        conversation.last_message_at = timezone.now()
        conversation.save(update_fields=["last_message_at"])

        return Response(DirectMessageSerializer(msg).data, status=status.HTTP_201_CREATED)
