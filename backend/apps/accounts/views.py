"""Views for the accounts app."""

import logging

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from apps.accounts.models import (
    CustomUser,
    InstructorProfile,
    StudentProfile,
)
from apps.accounts.serializers import (
    CustomRegisterSerializer,
    CustomTokenObtainPairSerializer,
    InstructorProfileSerializer,
    PasswordChangeSerializer,
    PasswordResetSerializer,
    StudentProfileSerializer,
    UserSerializer,
)
from apps.accounts.tasks import send_verification_email

User = get_user_model()
logger = logging.getLogger(__name__)


# ──────────────────────────────────────────────
# Auth Views
# ──────────────────────────────────────────────


class RegisterView(APIView):
    """Register a new user and return JWT tokens."""

    permission_classes = [permissions.AllowAny]
    serializer_class = CustomRegisterSerializer

    def post(self, request):
        serializer = CustomRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save(request=request)

        # Generate verification URL and send email asynchronously
        uid = urlsafe_base64_encode(force_bytes(str(user.pk)))
        token = default_token_generator.make_token(user)
        verification_url = (
            f"{settings.FRONTEND_URL}/verify-email?uid={uid}&token={token}"
        )
        send_verification_email.delay(str(user.pk), verification_url)

        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)

        return Response(
            {
                "message": "Registration successful. Please verify your email.",
                "user": UserSerializer(user).data,
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                },
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(TokenObtainPairView):
    """Obtain JWT token pair using email and password."""

    serializer_class = CustomTokenObtainPairSerializer


class LogoutView(APIView):
    """Blacklist the refresh token to log the user out."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get("refresh")
        if not refresh_token:
            return Response(
                {"detail": "Refresh token is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except Exception:
            return Response(
                {"detail": "Invalid or expired token."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {"detail": "Successfully logged out."},
            status=status.HTTP_200_OK,
        )


class EmailVerificationView(APIView):
    """Verify a user's email address via uid and token."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        uid = request.query_params.get("uid")
        token = request.query_params.get("token")

        if not uid or not token:
            return Response(
                {"detail": "Missing uid or token."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user_id = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=user_id)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            return Response(
                {"detail": "Invalid verification link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if user.is_verified:
            return Response(
                {"detail": "Email is already verified."},
                status=status.HTTP_200_OK,
            )

        if not default_token_generator.check_token(user, token):
            return Response(
                {"detail": "Invalid or expired token."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.is_verified = True
        user.save(update_fields=["is_verified", "updated_at"])

        return Response(
            {"detail": "Email verified successfully."},
            status=status.HTTP_200_OK,
        )


class PasswordChangeView(APIView):
    """Change the authenticated user's password."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = PasswordChangeSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {"detail": "Password changed successfully."},
            status=status.HTTP_200_OK,
        )


class PasswordResetView(APIView):
    """Request a password reset email."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Return success even if user not found (prevent email enumeration)
            return Response(
                {"detail": "If an account with this email exists, a reset link has been sent."},
                status=status.HTTP_200_OK,
            )

        uid = urlsafe_base64_encode(force_bytes(str(user.pk)))
        token = default_token_generator.make_token(user)
        reset_url = (
            f"{settings.FRONTEND_URL}/reset-password?uid={uid}&token={token}"
        )

        # Reuse the email task infrastructure
        from django.core.mail import send_mail

        send_mail(
            subject="AFAQ (آفاق) - Reset your password",
            message=(
                f"Hello {user.full_name},\n\n"
                f"Click the link below to reset your password:\n\n"
                f"{reset_url}\n\n"
                f"If you did not request this, please ignore this email.\n\n"
                f"Thank you,\nفريق آفاق | AFAQ Team"
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=True,
        )

        return Response(
            {"detail": "If an account with this email exists, a reset link has been sent."},
            status=status.HTTP_200_OK,
        )


# ──────────────────────────────────────────────
# User Views
# ──────────────────────────────────────────────


class UserMeView(generics.RetrieveUpdateAPIView):
    """Retrieve or update the currently authenticated user."""

    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class ProfileView(APIView):
    """
    Retrieve or update the authenticated user's profile.
    Returns the correct profile based on the user's role.
    """

    permission_classes = [permissions.IsAuthenticated]

    def _get_profile_and_serializer(self, user):
        """Return the profile instance and serializer class for the user's role."""
        if user.role == CustomUser.Role.STUDENT:
            profile, _ = StudentProfile.objects.get_or_create(user=user)
            return profile, StudentProfileSerializer
        elif user.role == CustomUser.Role.INSTRUCTOR:
            profile, _ = InstructorProfile.objects.get_or_create(user=user)
            return profile, InstructorProfileSerializer
        return None, None

    def get(self, request):
        profile, serializer_class = self._get_profile_and_serializer(request.user)
        if profile is None:
            return Response(
                {"detail": "No profile available for this role."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = serializer_class(profile)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def patch(self, request):
        profile, serializer_class = self._get_profile_and_serializer(request.user)
        if profile is None:
            return Response(
                {"detail": "No profile available for this role."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = serializer_class(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


# ──────────────────────────────────────────────
# Instructor Views
# ──────────────────────────────────────────────


class InstructorListView(generics.ListAPIView):
    """List all verified instructors."""

    serializer_class = InstructorProfileSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return (
            InstructorProfile.objects.filter(is_verified=True)
            .select_related("user")
            .order_by("-rating_avg")
        )


class InstructorDetailView(generics.RetrieveAPIView):
    """Retrieve a single instructor profile."""

    serializer_class = InstructorProfileSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "id"

    def get_queryset(self):
        return InstructorProfile.objects.select_related("user")
