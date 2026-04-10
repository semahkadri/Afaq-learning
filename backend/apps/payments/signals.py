"""Signals for the payments app."""

import logging

from django.db.models.signals import post_save
from django.dispatch import receiver

from apps.payments.models import CouponUsage, Order, Payment

logger = logging.getLogger(__name__)


@receiver(post_save, sender=Payment)
def handle_payment_completed(sender, instance, created, **kwargs):
    """
    When a payment is marked as completed, record coupon usage
    if the order had a coupon applied.
    """
    if instance.status != Payment.Status.COMPLETED:
        return

    order = instance.order

    # Record coupon usage if applicable
    if order.coupon and order.status == Order.Status.PAID:
        coupon = order.coupon
        _, usage_created = CouponUsage.objects.get_or_create(
            coupon=coupon,
            user=order.user,
        )
        if usage_created:
            coupon.used_count += 1
            coupon.save(update_fields=["used_count", "updated_at"])
            logger.info(
                "Coupon %s used by %s on order %s",
                coupon.code,
                order.user.email,
                order.order_number,
            )
