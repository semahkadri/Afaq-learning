"""Payment gateway service integrations."""

import hashlib
import hmac
import logging
from decimal import Decimal

import requests
import stripe
from django.conf import settings
from django.utils import timezone

from apps.payments.models import Order, Payment

logger = logging.getLogger(__name__)


class PaymentGatewayError(Exception):
    """Raised when a payment gateway returns an error."""

    pass


# ──────────────────────────────────────────────
# Stripe Service
# ──────────────────────────────────────────────


class StripeService:
    """Handles Stripe payment integration."""

    def __init__(self):
        stripe.api_key = settings.STRIPE_SECRET_KEY

    def create_checkout_session(self, order: Order, payment: Payment) -> dict:
        """
        Create a Stripe Checkout Session and return the session URL.

        Returns:
            dict with 'session_id', 'url', and 'gateway_transaction_id'.
        """
        try:
            line_items = []
            for item in order.items.select_related("course", "plan"):
                name = "Subscription Plan"
                if item.course:
                    name = item.course.title
                elif item.plan:
                    name = item.plan.name

                line_items.append({
                    "price_data": {
                        "currency": order.currency.lower(),
                        "product_data": {
                            "name": name,
                        },
                        "unit_amount": int(item.price * 100),  # Stripe uses cents
                    },
                    "quantity": item.quantity,
                })

            # Apply discount if present
            discounts = []
            if order.discount > Decimal("0.00"):
                coupon = stripe.Coupon.create(
                    amount_off=int(order.discount * 100),
                    currency=order.currency.lower(),
                    duration="once",
                    name=f"Discount for {order.order_number}",
                )
                discounts.append({"coupon": coupon.id})

            session = stripe.checkout.Session.create(
                payment_method_types=["card"],
                line_items=line_items,
                discounts=discounts if discounts else [],
                mode="payment",
                success_url=(
                    f"{settings.FRONTEND_URL}/payments/success"
                    f"?session_id={{CHECKOUT_SESSION_ID}}&order={order.id}"
                ),
                cancel_url=(
                    f"{settings.FRONTEND_URL}/payments/cancel?order={order.id}"
                ),
                client_reference_id=str(order.id),
                customer_email=order.user.email,
                metadata={
                    "order_id": str(order.id),
                    "order_number": order.order_number,
                },
            )

            payment.gateway_transaction_id = session.id
            payment.gateway_response = {"session_id": session.id}
            payment.save(update_fields=["gateway_transaction_id", "gateway_response", "updated_at"])

            return {
                "session_id": session.id,
                "url": session.url,
                "gateway_transaction_id": session.id,
            }
        except stripe.error.StripeError as e:
            logger.error("Stripe error creating checkout session: %s", str(e))
            payment.mark_failed()
            raise PaymentGatewayError(f"Stripe error: {str(e)}")

    @staticmethod
    def verify_webhook(payload: bytes, sig_header: str) -> dict:
        """
        Verify and parse a Stripe webhook event.

        Returns:
            The Stripe event object as a dict.
        """
        try:
            event = stripe.Webhook.construct_event(
                payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
            )
            return event
        except stripe.error.SignatureVerificationError:
            logger.warning("Stripe webhook signature verification failed.")
            raise PaymentGatewayError("Invalid Stripe webhook signature.")
        except ValueError:
            logger.warning("Invalid Stripe webhook payload.")
            raise PaymentGatewayError("Invalid webhook payload.")

    def process_refund(self, payment: Payment) -> dict:
        """
        Process a full refund for a completed payment.

        Returns:
            The Stripe Refund object as a dict.
        """
        if payment.status != Payment.Status.COMPLETED:
            raise PaymentGatewayError("Can only refund completed payments.")

        try:
            # Retrieve the checkout session to get the payment intent
            session = stripe.checkout.Session.retrieve(payment.gateway_transaction_id)
            payment_intent_id = session.payment_intent

            refund = stripe.Refund.create(payment_intent=payment_intent_id)

            payment.status = Payment.Status.REFUNDED
            payment.gateway_response = payment.gateway_response or {}
            payment.gateway_response["refund_id"] = refund.id
            payment.gateway_response["refund_status"] = refund.status
            payment.save(update_fields=["status", "gateway_response", "updated_at"])

            payment.order.status = Order.Status.REFUNDED
            payment.order.save(update_fields=["status", "updated_at"])

            return {
                "refund_id": refund.id,
                "status": refund.status,
            }
        except stripe.error.StripeError as e:
            logger.error("Stripe refund error: %s", str(e))
            raise PaymentGatewayError(f"Stripe refund error: {str(e)}")


# ──────────────────────────────────────────────
# Flouci Service
# ──────────────────────────────────────────────


class FlouciService:
    """Handles Flouci payment integration (Tunisian payment gateway)."""

    def __init__(self):
        self.app_token = settings.FLOUCI_APP_TOKEN
        self.app_secret = settings.FLOUCI_APP_SECRET
        self.base_url = settings.FLOUCI_API_URL
        self.session = requests.Session()
        self.session.headers.update({
            "Content-Type": "application/json",
        })

    def initiate_payment(self, order: Order, payment: Payment) -> dict:
        """
        Initiate a Flouci payment and return the redirect URL.

        Returns:
            dict with 'payment_id' and 'url'.
        """
        # Flouci expects amounts in millimes (1 TND = 1000 millimes)
        amount_millimes = int(order.total * 1000)

        payload = {
            "app_token": self.app_token,
            "app_secret": self.app_secret,
            "amount": str(amount_millimes),
            "accept_card": "true",
            "session_timeout_secs": 1800,
            "success_link": (
                f"{settings.FRONTEND_URL}/payments/success?order={order.id}"
            ),
            "fail_link": (
                f"{settings.FRONTEND_URL}/payments/cancel?order={order.id}"
            ),
            "developer_tracking_id": str(order.id),
        }

        try:
            response = self.session.post(
                f"{self.base_url}/generate_payment",
                json=payload,
                timeout=30,
            )
            response.raise_for_status()
            data = response.json()

            if data.get("result", {}).get("success"):
                flouci_payment_id = data["result"]["payment_id"]
                redirect_url = data["result"]["link"]

                payment.gateway_transaction_id = flouci_payment_id
                payment.gateway_response = data["result"]
                payment.save(
                    update_fields=["gateway_transaction_id", "gateway_response", "updated_at"]
                )

                return {
                    "payment_id": flouci_payment_id,
                    "url": redirect_url,
                }
            else:
                logger.error("Flouci payment initiation failed: %s", data)
                payment.mark_failed()
                raise PaymentGatewayError("Flouci payment initiation failed.")
        except requests.RequestException as e:
            logger.error("Flouci request error: %s", str(e))
            payment.mark_failed()
            raise PaymentGatewayError(f"Flouci request error: {str(e)}")

    def verify_payment(self, payment_id: str) -> dict:
        """
        Verify a Flouci payment status.

        Returns:
            dict with 'status' and full response data.
        """
        try:
            response = self.session.get(
                f"{self.base_url}/verify_payment/{payment_id}",
                headers={"apppublic": self.app_token, "appsecret": self.app_secret},
                timeout=30,
            )
            response.raise_for_status()
            data = response.json()

            return {
                "status": data.get("result", {}).get("status"),
                "data": data,
            }
        except requests.RequestException as e:
            logger.error("Flouci verify error: %s", str(e))
            raise PaymentGatewayError(f"Flouci verification error: {str(e)}")


# ──────────────────────────────────────────────
# Konnect Service
# ──────────────────────────────────────────────


class KonnectService:
    """Handles Konnect payment integration (Tunisian payment gateway)."""

    def __init__(self):
        self.api_key = settings.KONNECT_API_KEY
        self.wallet_id = settings.KONNECT_WALLET_ID
        self.base_url = settings.KONNECT_API_URL
        self.session = requests.Session()
        self.session.headers.update({
            "x-api-key": self.api_key,
            "Content-Type": "application/json",
        })

    def initiate_payment(self, order: Order, payment: Payment) -> dict:
        """
        Initiate a Konnect payment and return the redirect URL.

        Returns:
            dict with 'payment_ref' and 'url'.
        """
        # Konnect expects amounts in millimes (1 TND = 1000 millimes)
        amount_millimes = int(order.total * 1000)

        payload = {
            "receiverWalletId": self.wallet_id,
            "token": order.currency,
            "amount": amount_millimes,
            "type": "immediate",
            "description": f"Order {order.order_number}",
            "acceptedPaymentMethods": ["wallet", "bank_card", "e-DINAR", "flouci"],
            "lifespan": 30,  # minutes
            "checkoutForm": True,
            "addPaymentFeesToAmount": False,
            "firstName": order.user.first_name,
            "lastName": order.user.last_name,
            "email": order.user.email,
            "orderId": str(order.id),
            "webhook": f"{settings.FRONTEND_URL}/api/v1/payments/webhooks/konnect/",
            "silentWebhook": True,
            "successUrl": (
                f"{settings.FRONTEND_URL}/payments/success?order={order.id}"
            ),
            "failUrl": (
                f"{settings.FRONTEND_URL}/payments/cancel?order={order.id}"
            ),
            "theme": "light",
        }

        try:
            response = self.session.post(
                f"{self.base_url}/payments/init-payment",
                json=payload,
                timeout=30,
            )
            response.raise_for_status()
            data = response.json()

            payment_ref = data.get("paymentRef")
            pay_url = data.get("payUrl")

            if not payment_ref or not pay_url:
                logger.error("Konnect invalid response: %s", data)
                payment.mark_failed()
                raise PaymentGatewayError("Invalid response from Konnect.")

            payment.gateway_transaction_id = payment_ref
            payment.gateway_response = data
            payment.save(
                update_fields=["gateway_transaction_id", "gateway_response", "updated_at"]
            )

            return {
                "payment_ref": payment_ref,
                "url": pay_url,
            }
        except requests.RequestException as e:
            logger.error("Konnect request error: %s", str(e))
            payment.mark_failed()
            raise PaymentGatewayError(f"Konnect request error: {str(e)}")

    def verify_payment(self, payment_ref: str) -> dict:
        """
        Verify a Konnect payment status.

        Returns:
            dict with 'status' and full response data.
        """
        try:
            response = self.session.get(
                f"{self.base_url}/payments/{payment_ref}",
                timeout=30,
            )
            response.raise_for_status()
            data = response.json()

            payment_status = data.get("payment", {}).get("status")

            return {
                "status": payment_status,
                "data": data,
            }
        except requests.RequestException as e:
            logger.error("Konnect verify error: %s", str(e))
            raise PaymentGatewayError(f"Konnect verification error: {str(e)}")


# ──────────────────────────────────────────────
# Fulfillment Service
# ──────────────────────────────────────────────


def fulfill_order(order: Order):
    """
    Handle post-payment fulfillment: create enrollments and/or subscriptions.
    Called after a payment is confirmed as completed.
    """
    from datetime import timedelta

    from apps.payments.models import Subscription
    from apps.progress.models import Enrollment

    if order.order_type == Order.OrderType.COURSE:
        for item in order.items.select_related("course").filter(course__isnull=False):
            Enrollment.objects.get_or_create(
                student=order.user,
                course=item.course,
                defaults={
                    "source": "purchase",
                    "is_active": True,
                },
            )
    elif order.order_type == Order.OrderType.SUBSCRIPTION:
        for item in order.items.select_related("plan").filter(plan__isnull=False):
            plan = item.plan
            now = timezone.now()
            # Deactivate any existing active subscription for this user
            Subscription.objects.filter(
                user=order.user, status=Subscription.Status.ACTIVE
            ).update(status=Subscription.Status.EXPIRED, updated_at=now)

            Subscription.objects.create(
                user=order.user,
                plan=plan,
                order=order,
                status=Subscription.Status.ACTIVE,
                starts_at=now,
                expires_at=now + timedelta(days=plan.duration_days),
                auto_renew=True,
            )

    # Create invoice for the order
    from apps.payments.models import Invoice

    Invoice.objects.get_or_create(
        order=order,
        defaults={
            "user": order.user,
            "issued_at": timezone.now(),
            "status": Invoice.Status.PAID,
        },
    )
