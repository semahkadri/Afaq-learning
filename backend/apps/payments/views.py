"""Views for the payments app."""

import logging

from django.http import FileResponse, Http404
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from core.permissions import IsOwnerOrAdmin
from apps.payments.models import (
    Invoice,
    Order,
    Payment,
    Subscription,
    SubscriptionPlan,
)
from apps.payments.serializers import (
    ApplyCouponSerializer,
    InitiatePaymentSerializer,
    InvoiceSerializer,
    OrderCreateSerializer,
    OrderSerializer,
    PaymentSerializer,
    SubscriptionPlanSerializer,
    SubscriptionSerializer,
)
from apps.payments.services import (
    FlouciService,
    KonnectService,
    PaymentGatewayError,
    StripeService,
    fulfill_order,
)

logger = logging.getLogger(__name__)


# ──────────────────────────────────────────────
# Subscription Plans (public)
# ──────────────────────────────────────────────


class SubscriptionPlanViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Public endpoint to list and retrieve subscription plans.

    list: Returns all active subscription plans ordered by display order.
    retrieve: Returns a single plan by ID or slug.
    """

    serializer_class = SubscriptionPlanSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return SubscriptionPlan.objects.filter(is_active=True)


# ──────────────────────────────────────────────
# Orders
# ──────────────────────────────────────────────


class OrderViewSet(viewsets.ModelViewSet):
    """
    Manage orders for the authenticated user.

    list: Returns all orders for the current user.
    create: Creates a new order with items.
    retrieve: Returns a single order detail.
    apply_coupon: Applies a coupon code to a pending order.
    initiate_payment: Initiates payment for a pending order.
    cancel: Cancels a pending order.
    """

    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        user = self.request.user
        if user.role == "admin":
            return Order.objects.select_related("user", "coupon").prefetch_related("items")
        return Order.objects.filter(user=user).select_related("user", "coupon").prefetch_related(
            "items"
        )

    def get_serializer_class(self):
        if self.action == "create":
            return OrderCreateSerializer
        if self.action == "apply_coupon":
            return ApplyCouponSerializer
        if self.action == "initiate_payment":
            return InitiatePaymentSerializer
        return OrderSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=["post"], url_path="apply-coupon")
    def apply_coupon(self, request):
        """Apply a coupon code to an existing pending order."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        coupon = serializer.validated_data["coupon"]
        order = serializer.validated_data["order"]

        order.coupon = coupon
        order.save(update_fields=["coupon", "updated_at"])
        order.calculate_totals()

        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["post"], url_path="initiate-payment")
    def initiate_payment(self, request):
        """Create a payment record and redirect to the payment gateway."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        order_id = serializer.validated_data["order_id"]
        payment_method = serializer.validated_data["payment_method"]

        order = Order.objects.select_related("user").prefetch_related("items").get(id=order_id)

        # Create a payment record
        payment = Payment.objects.create(
            order=order,
            payment_method=payment_method,
            amount=order.total,
            currency=order.currency,
            status=Payment.Status.PENDING,
        )

        try:
            if payment_method == Payment.PaymentMethod.STRIPE:
                service = StripeService()
                result = service.create_checkout_session(order, payment)
            elif payment_method == Payment.PaymentMethod.FLOUCI:
                service = FlouciService()
                result = service.initiate_payment(order, payment)
            elif payment_method == Payment.PaymentMethod.KONNECT:
                service = KonnectService()
                result = service.initiate_payment(order, payment)
            elif payment_method in (
                Payment.PaymentMethod.D17,
                Payment.PaymentMethod.EDINAR,
                Payment.PaymentMethod.BANK,
                Payment.PaymentMethod.ONSITE,
            ):
                # For manual/offline methods, return the payment details
                return Response(
                    {
                        "payment_id": str(payment.id),
                        "order_number": order.order_number,
                        "amount": str(order.total),
                        "currency": order.currency,
                        "payment_method": payment_method,
                        "message": (
                            "Please complete the payment using the selected method. "
                            "Your order will be confirmed once payment is verified."
                        ),
                    },
                    status=status.HTTP_200_OK,
                )
            else:
                payment.mark_failed()
                return Response(
                    {"detail": "Unsupported payment method."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            return Response(
                {
                    "payment_id": str(payment.id),
                    "redirect_url": result["url"],
                    "gateway_transaction_id": payment.gateway_transaction_id,
                },
                status=status.HTTP_200_OK,
            )

        except PaymentGatewayError as e:
            return Response(
                {"detail": str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )

    @action(detail=True, methods=["post"], url_path="cancel")
    def cancel_order(self, request, pk=None):
        """Cancel a pending order."""
        order = self.get_object()
        if order.status != Order.Status.PENDING:
            return Response(
                {"detail": "Only pending orders can be cancelled."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order.status = Order.Status.CANCELLED
        order.save(update_fields=["status", "updated_at"])

        # Cancel any pending payments
        order.payments.filter(status=Payment.Status.PENDING).update(
            status=Payment.Status.FAILED
        )

        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)


# ──────────────────────────────────────────────
# Payments
# ──────────────────────────────────────────────


class PaymentView(generics.ListAPIView):
    """List payments for the authenticated user."""

    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "admin":
            return Payment.objects.select_related("order").all()
        return Payment.objects.filter(order__user=user).select_related("order")


# ──────────────────────────────────────────────
# Subscriptions
# ──────────────────────────────────────────────


class SubscriptionViewSet(viewsets.GenericViewSet):
    """
    Manage subscriptions for the authenticated user.

    current: Returns the user's active subscription.
    cancel: Cancels the user's active subscription.
    list: Returns all subscriptions for the current user.
    """

    serializer_class = SubscriptionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "admin":
            return Subscription.objects.select_related("plan", "order").all()
        return Subscription.objects.filter(user=user).select_related("plan", "order")

    def list(self, request):
        """List all subscriptions for the current user."""
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], url_path="current")
    def current(self, request):
        """Get the user's current active subscription."""
        from django.utils import timezone

        subscription = (
            self.get_queryset()
            .filter(
                status=Subscription.Status.ACTIVE,
                expires_at__gt=timezone.now(),
            )
            .order_by("-starts_at")
            .first()
        )

        if not subscription:
            return Response(
                {"detail": "No active subscription found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = self.get_serializer(subscription)
        return Response(serializer.data)

    @action(detail=True, methods=["post"], url_path="cancel")
    def cancel(self, request, pk=None):
        """Cancel an active subscription."""
        try:
            subscription = self.get_queryset().get(pk=pk)
        except Subscription.DoesNotExist:
            return Response(
                {"detail": "Subscription not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if subscription.status != Subscription.Status.ACTIVE:
            return Response(
                {"detail": "Only active subscriptions can be cancelled."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        subscription.cancel()
        serializer = self.get_serializer(subscription)
        return Response(serializer.data)


# ──────────────────────────────────────────────
# Invoices
# ──────────────────────────────────────────────


class InvoiceViewSet(viewsets.ReadOnlyModelViewSet):
    """
    List and retrieve invoices for the authenticated user.

    list: Returns all invoices for the current user.
    retrieve: Returns a single invoice.
    download: Downloads the invoice PDF.
    """

    serializer_class = InvoiceSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]

    def get_queryset(self):
        user = self.request.user
        if user.role == "admin":
            return Invoice.objects.select_related("order", "user").all()
        return Invoice.objects.filter(user=user).select_related("order", "user")

    @action(detail=True, methods=["get"], url_path="download")
    def download(self, request, pk=None):
        """Download the invoice PDF file."""
        invoice = self.get_object()
        if not invoice.pdf_file:
            # Trigger async PDF generation
            from apps.payments.tasks import generate_invoice_pdf

            generate_invoice_pdf.delay(str(invoice.id))
            return Response(
                {"detail": "Invoice PDF is being generated. Please try again shortly."},
                status=status.HTTP_202_ACCEPTED,
            )

        try:
            return FileResponse(
                invoice.pdf_file.open("rb"),
                content_type="application/pdf",
                as_attachment=True,
                filename=f"{invoice.invoice_number}.pdf",
            )
        except FileNotFoundError:
            raise Http404("Invoice PDF file not found.")


# ──────────────────────────────────────────────
# Webhooks
# ──────────────────────────────────────────────


@method_decorator(csrf_exempt, name="dispatch")
class StripeWebhookView(APIView):
    """Receive and process Stripe webhook events."""

    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        payload = request.body
        sig_header = request.META.get("HTTP_STRIPE_SIGNATURE", "")

        service = StripeService()
        try:
            event = service.verify_webhook(payload, sig_header)
        except PaymentGatewayError:
            return Response(
                {"detail": "Invalid webhook signature."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        from apps.payments.webhooks import handle_stripe_event

        try:
            handle_stripe_event(event)
        except Exception:
            logger.exception("Error processing Stripe webhook event.")
            return Response(
                {"detail": "Webhook processing error."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response({"status": "ok"}, status=status.HTTP_200_OK)


@method_decorator(csrf_exempt, name="dispatch")
class FlouciWebhookView(APIView):
    """Receive and process Flouci webhook/callback notifications."""

    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        payload = request.data

        from apps.payments.webhooks import handle_flouci_webhook

        try:
            handle_flouci_webhook(payload)
        except Exception:
            logger.exception("Error processing Flouci webhook.")
            return Response(
                {"detail": "Webhook processing error."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response({"status": "ok"}, status=status.HTTP_200_OK)


@method_decorator(csrf_exempt, name="dispatch")
class KonnectWebhookView(APIView):
    """Receive and process Konnect webhook notifications."""

    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        payload = request.data

        from apps.payments.webhooks import handle_konnect_webhook

        try:
            handle_konnect_webhook(payload)
        except Exception:
            logger.exception("Error processing Konnect webhook.")
            return Response(
                {"detail": "Webhook processing error."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response({"status": "ok"}, status=status.HTTP_200_OK)
