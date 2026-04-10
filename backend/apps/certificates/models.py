"""Certificate models."""

from django.conf import settings
from django.db import models

from core.models import BaseModel
from core.utils import generate_certificate_number


class CertificateTemplate(BaseModel):
    """Template for generating certificates."""

    name = models.CharField(max_length=200)
    background_image = models.ImageField(upload_to="certificates/templates/", blank=True)
    html_template = models.TextField(help_text="HTML template with placeholders: {{ student_name }}, {{ course_name }}, {{ date }}, {{ certificate_number }}, {{ instructor_name }}")
    is_default = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if self.is_default:
            CertificateTemplate.objects.filter(is_default=True).update(is_default=False)
        super().save(*args, **kwargs)


class IssuedCertificate(BaseModel):
    """Certificate issued to a student upon course completion."""

    certificate_number = models.CharField(max_length=50, unique=True, default=generate_certificate_number)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="certificates",
    )
    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.CASCADE,
        related_name="certificates",
    )
    template = models.ForeignKey(
        CertificateTemplate,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    pdf_file = models.FileField(upload_to="certificates/issued/", blank=True)
    verification_code = models.CharField(max_length=50, unique=True, default=generate_certificate_number)
    issued_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-issued_at"]
        unique_together = ["student", "course"]

    def __str__(self):
        return f"Certificate {self.certificate_number} - {self.student.email}"
