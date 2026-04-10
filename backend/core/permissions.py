"""Custom permission classes for RBAC."""

from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == "admin"


class IsInstructor(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == "instructor"


class IsStudent(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == "student"


class IsParent(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == "parent"


class IsInstructorOrAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ("instructor", "admin")


class IsOwnerOrAdmin(BasePermission):
    """Object-level permission: owner or admin."""

    def has_object_permission(self, request, view, obj):
        if request.user.role == "admin":
            return True
        if hasattr(obj, "user"):
            return obj.user == request.user
        if hasattr(obj, "instructor"):
            return obj.instructor == request.user
        if hasattr(obj, "author"):
            return obj.author == request.user
        if hasattr(obj, "student"):
            return obj.student == request.user
        return False


class IsEnrolledOrInstructorOrAdmin(BasePermission):
    """Check if the user is enrolled in the course, is the instructor, or is admin."""

    def has_object_permission(self, request, view, obj):
        user = request.user
        if user.role == "admin":
            return True

        course = getattr(obj, "course", obj)

        if hasattr(course, "instructor") and course.instructor == user:
            return True

        from apps.progress.models import Enrollment
        return Enrollment.objects.filter(student=user, course=course, is_active=True).exists()


class ReadOnly(BasePermission):
    def has_permission(self, request, view):
        return request.method in ("GET", "HEAD", "OPTIONS")
