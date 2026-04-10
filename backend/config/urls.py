"""Root URL configuration for AFAQ."""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path("admin/", admin.site.urls),

    # API v1
    path("api/v1/auth/", include("apps.accounts.urls.auth_urls")),
    path("api/v1/users/", include("apps.accounts.urls.user_urls")),
    path("api/v1/", include("apps.courses.urls")),
    path("api/v1/", include("apps.content.urls")),
    path("api/v1/", include("apps.assessments.urls")),
    path("api/v1/", include("apps.progress.urls")),
    path("api/v1/", include("apps.certificates.urls")),
    path("api/v1/", include("apps.payments.urls")),
    path("api/v1/", include("apps.community.urls")),
    path("api/v1/", include("apps.notifications.urls")),
    path("api/v1/", include("apps.live.urls")),
    path("api/v1/", include("apps.analytics.urls")),
    path("api/v1/", include("apps.cms.urls")),

    # API Documentation
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += [path("__debug__/", include("debug_toolbar.urls"))]
