"""Certificate views."""

from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import IssuedCertificate
from .serializers import CertificateVerifySerializer, IssuedCertificateSerializer
from .tasks import generate_certificate_pdf


class MyCertificatesView(generics.ListAPIView):
    """List certificates for the current user."""

    serializer_class = IssuedCertificateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return IssuedCertificate.objects.filter(
            student=self.request.user
        ).select_related("course", "course__instructor")


class CertificateDownloadView(generics.RetrieveAPIView):
    """Download a certificate PDF."""

    serializer_class = IssuedCertificateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return IssuedCertificate.objects.filter(student=self.request.user)

    def retrieve(self, request, *args, **kwargs):
        certificate = self.get_object()

        if not certificate.pdf_file:
            generate_certificate_pdf.delay(str(certificate.id))
            return Response(
                {"message": "Certificate is being generated. Please try again shortly."},
                status=status.HTTP_202_ACCEPTED,
            )

        return Response(IssuedCertificateSerializer(certificate).data)


class CertificateVerifyView(APIView):
    """Verify a certificate by its verification code. Public endpoint."""

    permission_classes = [permissions.AllowAny]

    def get(self, request, code):
        try:
            cert = IssuedCertificate.objects.select_related(
                "student", "course"
            ).get(verification_code=code)
        except IssuedCertificate.DoesNotExist:
            return Response(
                {"is_valid": False, "message": "Certificate not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        is_valid = True
        if cert.expires_at and cert.expires_at < timezone.now():
            is_valid = False

        data = {
            "certificate_number": cert.certificate_number,
            "student_name": f"{cert.student.first_name} {cert.student.last_name}",
            "course_title": cert.course.title,
            "issued_at": cert.issued_at,
            "is_valid": is_valid,
        }

        return Response(data)
