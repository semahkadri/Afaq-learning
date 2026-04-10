"""Webhook handler functions for payment gateways."""

import logging

from django.utils import timezone

from apps.payments.models import Order, Payment
from apps.payments.services import (
    FlouciService,
    KonnectService,
    PaymentGatewayError,
    StripeService,
    fulfill_order,
)

logger = logging.getLogger(__name__)


def handle_stripe_event(event: dict):
    """
    Process a verified Stripe webhook event.

    Handles checkout.session.completed and checkout.session.expired events.
    """
    event_type = event.get("type", "")
    data_object = event.get("data", {}).get("object", {})

    if event_type == "checkout.session.completed":
        session_id = data_object.get("id")
        order_id = data_object.get("client_reference_id") or data_object.get(
            "metadata", {}
        ).get("order_id")

        if not order_id:
            logger.warning("Stripe webhook: no order_id in session %s", session_id)
            return

        try:
            payment = Payment.objects.select_related("order").get(
                gateway_transaction_id=session_id,
                payment_method=Payment.PaymentMethod.STRIPE,
            )
        except Payment.DoesNotExist:
            logger.warning(
                "Stripe webhook: no payment found for session %s", session_id
            )
            return

        if payment.status == Payment.Status.COMPLETED:
            logger.info("Stripe webhook: payment already completed for session %s", session_id)
            return

        payment.gateway_response = payment.gateway_response or {}
        payment.gateway_response["webhook_event"] = event_type
        payment.gateway_response["payment_status"] = data_object.get("payment_status")
        payment.mark_completed()

        fulfill_order(payment.order)

        logger.info(
            "Stripe payment completed: order=%s, session=%s",
            payment.order.order_number,
            session_id,
        )

    elif event_type == "checkout.session.expired":
        session_id = data_object.get("id")
        try:
            payment = Payment.objects.select_related("order").get(
                gateway_transaction_id=session_id,
                payment_method=Payment.PaymentMethod.STRIPE,
            )
        except Payment.DoesNotExist:
            return

        if payment.status == Payment.Status.PENDING:
            payment.mark_failed()
            logger.info("Stripe session expired: session=%s", session_id)

    elif event_type == "charge.refunded":
        payment_intent_id = data_object.get("payment_intent")
        if payment_intent_id:
            payments = Payment.objects.filter(
                payment_method=Payment.PaymentMethod.STRIPE,
                status=Payment.Status.COMPLETED,
            )
            for payment in payments:
                response = payment.gateway_response or {}
                if response.get("payment_intent") == payment_intent_id:
                    payment.status = Payment.Status.REFUNDED
                    payment.save(update_fields=["status", "updated_at"])
                    payment.order.status = Order.Status.REFUNDED
                    payment.order.save(update_fields=["status", "updated_at"])
                    break


def handle_flouci_webhook(payload: dict):
    """
    Process a Flouci webhook/callback notification.

    Verifies the payment with Flouci's API and updates the order accordingly.
    """
    payment_id = payload.get("payment_id")
    if not payment_id:
        logger.warning("Flouci webhook: no payment_id in payload")
        return

    try:
        payment = Payment.objects.select_related("order").get(
            gateway_transaction_id=payment_id,
            payment_method=Payment.PaymentMethod.FLOUCI,
        )
    except Payment.DoesNotExist:
        logger.warning("Flouci webhook: no payment found for ID %s", payment_id)
        return

    if payment.status == Payment.Status.COMPLETED:
        logger.info("Flouci webhook: payment already completed for ID %s", payment_id)
        return

    # Verify with Flouci API
    service = FlouciService()
    try:
        result = service.verify_payment(payment_id)
    except PaymentGatewayError as e:
        logger.error("Flouci verification failed: %s", str(e))
        return

    flouci_status = result.get("status")

    payment.gateway_response = payment.gateway_response or {}
    payment.gateway_response["verification"] = result.get("data")
    payment.save(update_fields=["gateway_response", "updated_at"])

    if flouci_status == "SUCCESS":
        payment.mark_completed()
        fulfill_order(payment.order)
        logger.info(
            "Flouci payment completed: order=%s, payment_id=%s",
            payment.order.order_number,
            payment_id,
        )
    else:
        payment.mark_failed()
        logger.info(
            "Flouci payment failed: order=%s, status=%s",
            payment.order.order_number,
            flouci_status,
        )


def handle_konnect_webhook(payload: dict):
    """
    Process a Konnect webhook notification.

    Verifies the payment with Konnect's API and updates the order accordingly.
    """
    payment_ref = payload.get("payment_ref")
    if not payment_ref:
        logger.warning("Konnect webhook: no payment_ref in payload")
        return

    try:
        payment = Payment.objects.select_related("order").get(
            gateway_transaction_id=payment_ref,
            payment_method=Payment.PaymentMethod.KONNECT,
        )
    except Payment.DoesNotExist:
        logger.warning("Konnect webhook: no payment found for ref %s", payment_ref)
        return

    if payment.status == Payment.Status.COMPLETED:
        logger.info("Konnect webhook: payment already completed for ref %s", payment_ref)
        return

    # Verify with Konnect API
    service = KonnectService()
    try:
        result = service.verify_payment(payment_ref)
    except PaymentGatewayError as e:
        logger.error("Konnect verification failed: %s", str(e))
        return

    konnect_status = result.get("status")

    payment.gateway_response = payment.gateway_response or {}
    payment.gateway_response["verification"] = result.get("data")
    payment.save(update_fields=["gateway_response", "updated_at"])

    if konnect_status == "completed":
        payment.mark_completed()
        fulfill_order(payment.order)
        logger.info(
            "Konnect payment completed: order=%s, ref=%s",
            payment.order.order_number,
            payment_ref,
        )
    elif konnect_status in ("failed", "expired"):
        payment.mark_failed()
        logger.info(
            "Konnect payment failed: order=%s, status=%s",
            payment.order.order_number,
            konnect_status,
        )
