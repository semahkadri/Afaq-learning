"""Payment, subscription, and billing models."""

from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone

from core.models import BaseModel
from core.utils import generate_invoice_number, generate_order_number


# ──────────────────────────────────────────────
# Subscription Plan
# ──────────────────────────────────────────────


class SubscriptionPlan(BaseModel):
    """Defines a subscription plan with pricing and feature access."""

    name = models.CharField("name", max_length=255)
    name_ar = models.CharField("name (Arabic)", max_length=255, blank=True, default="")
    slug = models.SlugField("slug", max_length=255, unique=True, allow_unicode=True)
    description = models.TextField("description", blank=True, default="")
    description_ar = models.TextField("description (Arabic)", blank=True, default="")
    price = models.DecimalField(
        "price",
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    duration_days = models.PositiveIntegerField("duration (days)")
    features = models.JSONField("features", default=list, blank=True)
    level_access = models.JSONField(
        "level access",
        default=list,
        blank=True,
        help_text="List of level IDs or slugs this plan grants access to.",
    )
    is_active = models.BooleanField("active", default=True, db_index=True)
    order = models.PositiveIntegerField("display order", default=0, db_index=True)

    class Meta:
        verbose_name = "subscription plan"
        verbose_name_plural = "subscription plans"
        ordering = ["order", "price"]

    def __str__(self):
        return self.name


# ──────────────────────────────────────────────
# Coupon
# ──────────────────────────────────────────────


class Coupon(BaseModel):
    """Discount coupon that can be applied to orders."""

    class DiscountType(models.TextChoices):
        PERCENTAGE = "percentage", "Percentage"
        FIXED = "fixed", "Fixed Amount"

    code = models.CharField("code", max_length=50, unique=True, db_index=True)
    discount_type = models.CharField(
        "discount type",
        max_length=10,
        choices=DiscountType.choices,
    )
    discount_value = models.DecimalField(
        "discount value",
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    min_purchase = models.DecimalField(
        "minimum purchase",
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    max_uses = models.PositiveIntegerField("maximum uses", null=True, blank=True)
    used_count = models.PositiveIntegerField("times used", default=0)
    max_uses_per_user = models.PositiveIntegerField("max uses per user", default=1)
    valid_from = models.DateTimeField("valid from")
    valid_until = models.DateTimeField("valid until")
    applicable_courses = models.ManyToManyField(
        "courses.Course",
        blank=True,
        related_name="coupons",
        verbose_name="applicable courses",
    )
    applicable_plans = models.ManyToManyField(
        SubscriptionPlan,
        blank=True,
        related_name="coupons",
        verbose_name="applicable plans",
    )
    is_active = models.BooleanField("active", default=True, db_index=True)

    class Meta:
        verbose_name = "coupon"
        verbose_name_plural = "coupons"
        ordering = ["-created_at"]

    def __str__(self):
        return self.code

    def save(self, *args, **kwargs):
        self.code = self.code.upper()
        super().save(*args, **kwargs)

    @property
    def is_valid(self):
        """Check if the coupon is currently valid for use."""
        now = timezone.now()
        if not self.is_active:
            return False
        if now < self.valid_from or now > self.valid_until:
            return False
        if self.max_uses is not None and self.used_count >= self.max_uses:
            return False
        return True

    def is_valid_for_user(self, user):
        """Check if a specific user can still use this coupon."""
        if not self.is_valid:
            return False
        user_usage = CouponUsage.objects.filter(coupon=self, user=user).count()
        return user_usage < self.max_uses_per_user

    def calculate_discount(self, subtotal):
        """Calculate the discount amount for a given subtotal."""
        if self.min_purchase and subtotal < self.min_purchase:
            return Decimal("0.00")
        if self.discount_type == self.DiscountType.PERCENTAGE:
            discount = (subtotal * self.discount_value) / Decimal("100")
            return min(discount, subtotal)
        return min(self.discount_value, subtotal)


class CouponUsage(BaseModel):
    """Tracks per-user coupon usage."""

    coupon = models.ForeignKey(
        Coupon,
        on_delete=models.CASCADE,
        related_name="usages",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="coupon_usages",
    )
    used_at = models.DateTimeField("used at", auto_now_add=True)

    class Meta:
        verbose_name = "coupon usage"
        verbose_name_plural = "coupon usages"
        ordering = ["-used_at"]

    def __str__(self):
        return f"{self.user.email} used {self.coupon.code}"


# ──────────────────────────────────────────────
# Order
# ──────────────────────────────────────────────


class Order(BaseModel):
    """Represents a purchase order for courses or subscriptions."""

    class OrderType(models.TextChoices):
        COURSE = "course", "Course"
        SUBSCRIPTION = "subscription", "Subscription"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PAID = "paid", "Paid"
        FAILED = "failed", "Failed"
        REFUNDED = "refunded", "Refunded"
        CANCELLED = "cancelled", "Cancelled"

    order_number = models.CharField(
        "order number",
        max_length=50,
        unique=True,
        db_index=True,
        editable=False,
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="orders",
    )
    order_type = models.CharField(
        "order type",
        max_length=20,
        choices=OrderType.choices,
    )
    status = models.CharField(
        "status",
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    subtotal = models.DecimalField(
        "subtotal",
        max_digits=10,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    discount = models.DecimalField(
        "discount",
        max_digits=10,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    tax = models.DecimalField(
        "tax",
        max_digits=10,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    total = models.DecimalField(
        "total",
        max_digits=10,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    currency = models.CharField("currency", max_length=3, default="TND")
    coupon = models.ForeignKey(
        Coupon,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="orders",
    )

    class Meta:
        verbose_name = "order"
        verbose_name_plural = "orders"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "status"]),
            models.Index(fields=["order_number"]),
        ]

    def __str__(self):
        return f"{self.order_number} - {self.user.email}"

    def save(self, *args, **kwargs):
        if not self.order_number:
            self.order_number = generate_order_number()
        super().save(*args, **kwargs)

    def calculate_totals(self):
        """Recalculate order totals from items and coupon."""
        items = self.items.all()
        self.subtotal = sum(item.price * item.quantity for item in items)
        if self.coupon and self.coupon.is_valid:
            self.discount = self.coupon.calculate_discount(self.subtotal)
        else:
            self.discount = Decimal("0.00")
        self.total = max(self.subtotal - self.discount + self.tax, Decimal("0.00"))
        self.save(update_fields=["subtotal", "discount", "total", "updated_at"])


# ──────────────────────────────────────────────
# Order Item
# ──────────────────────────────────────────────


class OrderItem(BaseModel):
    """Individual item within an order."""

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="items",
    )
    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="order_items",
    )
    plan = models.ForeignKey(
        SubscriptionPlan,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="order_items",
    )
    price = models.DecimalField(
        "price",
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    quantity = models.PositiveIntegerField("quantity", default=1)

    class Meta:
        verbose_name = "order item"
        verbose_name_plural = "order items"
        ordering = ["created_at"]

    def __str__(self):
        if self.course:
            return f"{self.order.order_number} - {self.course.title}"
        if self.plan:
            return f"{self.order.order_number} - {self.plan.name}"
        return f"{self.order.order_number} - item"

    @property
    def line_total(self):
        return self.price * self.quantity


# ──────────────────────────────────────────────
# Payment
# ──────────────────────────────────────────────


class Payment(BaseModel):
    """Records a payment attempt against an order."""

    class PaymentMethod(models.TextChoices):
        STRIPE = "stripe", "Stripe"
        FLOUCI = "flouci", "Flouci"
        KONNECT = "konnect", "Konnect"
        D17 = "d17", "D17"
        EDINAR = "edinar", "E-Dinar"
        BANK = "bank", "Bank Transfer"
        ONSITE = "onsite", "On-site Payment"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"
        REFUNDED = "refunded", "Refunded"

    order = models.ForeignKey(
        Order,
        on_delete=models.PROTECT,
        related_name="payments",
    )
    payment_method = models.CharField(
        "payment method",
        max_length=20,
        choices=PaymentMethod.choices,
    )
    gateway_transaction_id = models.CharField(
        "gateway transaction ID",
        max_length=255,
        null=True,
        blank=True,
        db_index=True,
    )
    amount = models.DecimalField(
        "amount",
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    currency = models.CharField("currency", max_length=3, default="TND")
    status = models.CharField(
        "status",
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    gateway_response = models.JSONField(
        "gateway response",
        null=True,
        blank=True,
        default=None,
    )
    paid_at = models.DateTimeField("paid at", null=True, blank=True)

    class Meta:
        verbose_name = "payment"
        verbose_name_plural = "payments"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["order", "status"]),
        ]

    def __str__(self):
        return f"Payment {self.id} for {self.order.order_number}"

    def mark_completed(self):
        """Mark payment as completed and update the associated order."""
        self.status = self.Status.COMPLETED
        self.paid_at = timezone.now()
        self.save(update_fields=["status", "paid_at", "updated_at"])

        self.order.status = Order.Status.PAID
        self.order.save(update_fields=["status", "updated_at"])

    def mark_failed(self):
        """Mark payment as failed."""
        self.status = self.Status.FAILED
        self.save(update_fields=["status", "updated_at"])

        if not self.order.payments.filter(status=self.Status.COMPLETED).exists():
            self.order.status = Order.Status.FAILED
            self.order.save(update_fields=["status", "updated_at"])


# ──────────────────────────────────────────────
# Subscription
# ──────────────────────────────────────────────


class Subscription(BaseModel):
    """Tracks a user's active subscription to a plan."""

    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        EXPIRED = "expired", "Expired"
        CANCELLED = "cancelled", "Cancelled"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="subscriptions",
    )
    plan = models.ForeignKey(
        SubscriptionPlan,
        on_delete=models.PROTECT,
        related_name="subscriptions",
    )
    order = models.ForeignKey(
        Order,
        on_delete=models.PROTECT,
        related_name="subscriptions",
    )
    status = models.CharField(
        "status",
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
        db_index=True,
    )
    starts_at = models.DateTimeField("starts at")
    expires_at = models.DateTimeField("expires at", db_index=True)
    auto_renew = models.BooleanField("auto renew", default=True)
    cancelled_at = models.DateTimeField("cancelled at", null=True, blank=True)

    class Meta:
        verbose_name = "subscription"
        verbose_name_plural = "subscriptions"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "status"]),
            models.Index(fields=["expires_at", "status"]),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.plan.name} ({self.status})"

    @property
    def is_active(self):
        return self.status == self.Status.ACTIVE and self.expires_at > timezone.now()

    def cancel(self):
        """Cancel the subscription."""
        self.status = self.Status.CANCELLED
        self.auto_renew = False
        self.cancelled_at = timezone.now()
        self.save(update_fields=["status", "auto_renew", "cancelled_at", "updated_at"])

    def expire(self):
        """Mark subscription as expired."""
        self.status = self.Status.EXPIRED
        self.auto_renew = False
        self.save(update_fields=["status", "auto_renew", "updated_at"])


# ──────────────────────────────────────────────
# Invoice
# ──────────────────────────────────────────────


class Invoice(BaseModel):
    """Invoice generated for a completed order."""

    class Status(models.TextChoices):
        ISSUED = "issued", "Issued"
        PAID = "paid", "Paid"
        OVERDUE = "overdue", "Overdue"

    invoice_number = models.CharField(
        "invoice number",
        max_length=50,
        unique=True,
        db_index=True,
        editable=False,
    )
    order = models.OneToOneField(
        Order,
        on_delete=models.PROTECT,
        related_name="invoice",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="invoices",
    )
    pdf_file = models.FileField(
        "PDF file",
        upload_to="invoices/%Y/%m/",
        null=True,
        blank=True,
    )
    issued_at = models.DateTimeField("issued at", default=timezone.now)
    due_date = models.DateTimeField("due date", null=True, blank=True)
    status = models.CharField(
        "status",
        max_length=20,
        choices=Status.choices,
        default=Status.ISSUED,
        db_index=True,
    )

    class Meta:
        verbose_name = "invoice"
        verbose_name_plural = "invoices"
        ordering = ["-issued_at"]

    def __str__(self):
        return f"{self.invoice_number} - {self.user.email}"

    def save(self, *args, **kwargs):
        if not self.invoice_number:
            self.invoice_number = generate_invoice_number()
        super().save(*args, **kwargs)
