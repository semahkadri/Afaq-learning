"""URL configuration for the payments app."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.payments.views import (
    FlouciWebhookView,
    InvoiceViewSet,
    KonnectWebhookView,
    OrderViewSet,
    PaymentView,
    StripeWebhookView,
    SubscriptionPlanViewSet,
    SubscriptionViewSet,
)

router = DefaultRouter()
router.register(r"plans", SubscriptionPlanViewSet, basename="subscription-plan")
router.register(r"orders", OrderViewSet, basename="order")
router.register(r"subscriptions", SubscriptionViewSet, basename="subscription")
router.register(r"invoices", InvoiceViewSet, basename="invoice")

urlpatterns = [
    path("payments/", include(router.urls)),
    path("payments/payment-history/", PaymentView.as_view(), name="payment-history"),

    # Webhook endpoints (no auth, CSRF exempt)
    path(
        "payments/webhooks/stripe/",
        StripeWebhookView.as_view(),
        name="stripe-webhook",
    ),
    path(
        "payments/webhooks/flouci/",
        FlouciWebhookView.as_view(),
        name="flouci-webhook",
    ),
    path(
        "payments/webhooks/konnect/",
        KonnectWebhookView.as_view(),
        name="konnect-webhook",
    ),
]
