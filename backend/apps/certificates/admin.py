from django.contrib import admin

from .models import CertificateTemplate, IssuedCertificate


@admin.register(CertificateTemplate)
class CertificateTemplateAdmin(admin.ModelAdmin):
    list_display = ["name", "is_default", "created_at"]


@admin.register(IssuedCertificate)
class IssuedCertificateAdmin(admin.ModelAdmin):
    list_display = ["certificate_number", "student", "course", "issued_at"]
    search_fields = ["certificate_number", "student__email", "course__title"]
    list_filter = ["issued_at"]
    readonly_fields = ["certificate_number", "verification_code", "issued_at"]
