"""Certificate URL configuration."""

from django.urls import path

from . import views

urlpatterns = [
    path("certificates/", views.MyCertificatesView.as_view(), name="my-certificates"),
    path("certificates/<uuid:pk>/download/", views.CertificateDownloadView.as_view(), name="certificate-download"),
    path("certificates/verify/<str:code>/", views.CertificateVerifyView.as_view(), name="certificate-verify"),
]
