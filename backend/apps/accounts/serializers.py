"""Serializers for the accounts app."""

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from apps.accounts.models import StudentProfile, InstructorProfile

User = get_user_model()


# ──────────────────────────────────────────────
# Auth Serializers
# ──────────────────────────────────────────────


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Custom JWT token serializer that adds role and full_name to the token."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["role"] = user.role
        token["full_name"] = user.full_name
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data["role"] = self.user.role
        data["full_name"] = self.user.full_name
        data["user_id"] = str(self.user.id)
        return data


class CustomRegisterSerializer(serializers.Serializer):
    """Serializer for user registration with role and phone."""

    email = serializers.EmailField(required=True)
    password1 = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField(required=True, max_length=150)
    last_name = serializers.CharField(required=True, max_length=150)
    role = serializers.ChoiceField(
        choices=User.Role.choices,
        default=User.Role.STUDENT,
    )
    phone = serializers.CharField(required=False, allow_blank=True, default="")

    def validate_email(self, value):
        email = value.lower().strip()
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError(
                "A user with this email already exists."
            )
        return email

    def validate_phone(self, value):
        if value and User.objects.filter(phone=value).exists():
            raise serializers.ValidationError(
                "A user with this phone number already exists."
            )
        return value

    def validate(self, data):
        if data["password1"] != data["password2"]:
            raise serializers.ValidationError(
                {"password2": "Passwords do not match."}
            )
        validate_password(data["password1"])
        return data

    def get_cleaned_data(self):
        return {
            "email": self.validated_data.get("email", ""),
            "password": self.validated_data.get("password1", ""),
            "first_name": self.validated_data.get("first_name", ""),
            "last_name": self.validated_data.get("last_name", ""),
            "role": self.validated_data.get("role", User.Role.STUDENT),
            "phone": self.validated_data.get("phone", "") or None,
        }

    def save(self, request=None):
        cleaned_data = self.get_cleaned_data()
        password = cleaned_data.pop("password")
        user = User(**cleaned_data)
        user.set_password(password)
        user.save()
        return user


# ──────────────────────────────────────────────
# User Serializers
# ──────────────────────────────────────────────


class UserSerializer(serializers.ModelSerializer):
    """Serializer for the CustomUser model."""

    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "phone",
            "first_name",
            "last_name",
            "full_name",
            "role",
            "avatar",
            "is_verified",
            "language_pref",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "email", "role", "is_verified", "created_at", "updated_at"]


# ──────────────────────────────────────────────
# Profile Serializers
# ──────────────────────────────────────────────


class StudentProfileSerializer(serializers.ModelSerializer):
    """Serializer for the StudentProfile model."""

    user = UserSerializer(read_only=True)

    class Meta:
        model = StudentProfile
        fields = [
            "id",
            "user",
            "level",
            "section",
            "school_name",
            "governorate",
            "bio",
            "date_of_birth",
            "xp_points",
            "current_streak",
            "longest_streak",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "user",
            "xp_points",
            "current_streak",
            "longest_streak",
            "created_at",
            "updated_at",
        ]


class InstructorProfileSerializer(serializers.ModelSerializer):
    """Serializer for the InstructorProfile model."""

    user = UserSerializer(read_only=True)

    class Meta:
        model = InstructorProfile
        fields = [
            "id",
            "user",
            "bio",
            "specialization",
            "qualifications",
            "years_experience",
            "is_verified",
            "rating_avg",
            "total_students",
            "total_courses",
            "payout_info",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "user",
            "is_verified",
            "rating_avg",
            "total_students",
            "total_courses",
            "created_at",
            "updated_at",
        ]


# ──────────────────────────────────────────────
# Password Serializers
# ──────────────────────────────────────────────


class PasswordChangeSerializer(serializers.Serializer):
    """Serializer for changing the authenticated user's password."""

    old_password = serializers.CharField(required=True, write_only=True)
    new_password = serializers.CharField(required=True, write_only=True, min_length=8)
    new_password_confirm = serializers.CharField(
        required=True, write_only=True, min_length=8
    )

    def validate_old_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    def validate(self, data):
        if data["new_password"] != data["new_password_confirm"]:
            raise serializers.ValidationError(
                {"new_password_confirm": "New passwords do not match."}
            )
        validate_password(data["new_password"], self.context["request"].user)
        return data

    def save(self):
        user = self.context["request"].user
        user.set_password(self.validated_data["new_password"])
        user.save(update_fields=["password", "updated_at"])
        return user


class PasswordResetSerializer(serializers.Serializer):
    """Serializer for requesting a password reset email."""

    email = serializers.EmailField(required=True)

    def validate_email(self, value):
        return value.lower().strip()
