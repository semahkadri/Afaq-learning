"""Certificate Celery tasks."""

import logging

from celery import shared_task

logger = logging.getLogger(__name__)


@shared_task
def generate_certificate_pdf(certificate_id):
    """Generate a PDF certificate for an issued certificate."""
    from django.template import Template, Context
    from django.core.files.base import ContentFile

    from .models import IssuedCertificate, CertificateTemplate

    try:
        certificate = IssuedCertificate.objects.select_related(
            "student", "course", "course__instructor", "template"
        ).get(id=certificate_id)
    except IssuedCertificate.DoesNotExist:
        logger.error("Certificate %s not found", certificate_id)
        return

    template = certificate.template or CertificateTemplate.objects.filter(is_default=True).first()

    if not template:
        logger.error("No certificate template found for %s", certificate_id)
        return

    context = Context({
        "student_name": f"{certificate.student.first_name} {certificate.student.last_name}",
        "course_name": certificate.course.title,
        "instructor_name": f"{certificate.course.instructor.first_name} {certificate.course.instructor.last_name}",
        "certificate_number": certificate.certificate_number,
        "date": certificate.issued_at.strftime("%B %d, %Y"),
        "verification_code": certificate.verification_code,
    })

    html_content = Template(template.html_template).render(context)

    try:
        from weasyprint import HTML
        pdf_bytes = HTML(string=html_content).write_pdf()
        filename = f"certificate_{certificate.certificate_number}.pdf"
        certificate.pdf_file.save(filename, ContentFile(pdf_bytes), save=True)
        logger.info("Certificate PDF generated for %s", certificate_id)
    except Exception:
        logger.exception("Failed to generate PDF for certificate %s", certificate_id)


@shared_task
def issue_certificate_on_completion(enrollment_id):
    """Auto-issue certificate when a student completes a course."""
    from apps.progress.models import Enrollment
    from .models import IssuedCertificate

    try:
        enrollment = Enrollment.objects.select_related("student", "course").get(id=enrollment_id)
    except Enrollment.DoesNotExist:
        return

    if enrollment.completed_at is None:
        return

    cert, created = IssuedCertificate.objects.get_or_create(
        student=enrollment.student,
        course=enrollment.course,
    )

    if created:
        generate_certificate_pdf.delay(str(cert.id))
