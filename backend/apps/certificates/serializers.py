"""Certificate serializers."""

from rest_framework import serializers

from .models import CertificateTemplate, IssuedCertificate


class CertificateTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CertificateTemplate
        fields = ["id", "name", "background_image", "is_default"]


class IssuedCertificateSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    course_title = serializers.CharField(source="course.title", read_only=True)
    instructor_name = serializers.SerializerMethodField()

    class Meta:
        model = IssuedCertificate
        fields = [
            "id", "certificate_number", "student_name", "course_title",
            "instructor_name", "pdf_file", "verification_code",
            "issued_at", "expires_at",
        ]

    def get_student_name(self, obj):
        return f"{obj.student.first_name} {obj.student.last_name}"

    def get_instructor_name(self, obj):
        instructor = obj.course.instructor
        return f"{instructor.first_name} {instructor.last_name}"


class CertificateVerifySerializer(serializers.Serializer):
    certificate_number = serializers.CharField(read_only=True)
    student_name = serializers.CharField(read_only=True)
    course_title = serializers.CharField(read_only=True)
    issued_at = serializers.DateTimeField(read_only=True)
    is_valid = serializers.BooleanField(read_only=True)
