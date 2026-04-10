"""Serializers for the payments app."""

from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers

from apps.payments.models import (
    Coupon,
    Invoice,
    Order,
    OrderItem,
    Payment,
    Subscription,
    SubscriptionPlan,
)


# ──────────────────────────────────────────────
# Subscription Plan
# ──────────────────────────────────────────────


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionPlan
        fields = [
            "id",
            "name",
            "name_ar",
            "slug",
            "description",
            "description_ar",
            "price",
            "duration_days",
            "features",
            "level_access",
            "is_active",
            "order",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


# ──────────────────────────────────────────────
# Order Items
# ──────────────────────────────────────────────


class OrderItemSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source="course.title", read_only=True, default=None)
    plan_name = serializers.CharField(source="plan.name", read_only=True, default=None)
    line_total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "course",
            "course_title",
            "plan",
            "plan_name",
            "price",
            "quantity",
            "line_total",
        ]
        read_only_fields = ["id", "line_total"]


class OrderItemCreateSerializer(serializers.Serializer):
    """Used inside OrderCreateSerializer to accept item data."""

    course = serializers.UUIDField(required=False, allow_null=True)
    plan = serializers.UUIDField(required=False, allow_null=True)

    def validate(self, attrs):
        course = attrs.get("course")
        plan = attrs.get("plan")
        if not course and not plan:
            raise serializers.ValidationError(
                "Each item must reference either a course or a subscription plan."
            )
        if course and plan:
            raise serializers.ValidationError(
                "An item cannot reference both a course and a subscription plan."
            )
        return attrs


# ──────────────────────────────────────────────
# Order
# ──────────────────────────────────────────────


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user_email = serializers.EmailField(source="user.email", read_only=True)
    coupon_code = serializers.CharField(source="coupon.code", read_only=True, default=None)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "user",
            "user_email",
            "order_type",
            "status",
            "subtotal",
            "discount",
            "tax",
            "total",
            "currency",
            "coupon",
            "coupon_code",
            "items",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "order_number",
            "user",
            "status",
            "subtotal",
            "discount",
            "tax",
            "total",
            "created_at",
            "updated_at",
        ]


class OrderCreateSerializer(serializers.Serializer):
    """Handles order creation with nested items."""

    order_type = serializers.ChoiceField(choices=Order.OrderType.choices)
    items = OrderItemCreateSerializer(many=True)
    coupon_code = serializers.CharField(required=False, allow_blank=True)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("At least one item is required.")
        return value

    def validate(self, attrs):
        order_type = attrs["order_type"]
        items = attrs["items"]

        if order_type == Order.OrderType.COURSE:
            for item in items:
                if not item.get("course"):
                    raise serializers.ValidationError(
                        "Course orders must contain course items."
                    )
        elif order_type == Order.OrderType.SUBSCRIPTION:
            if len(items) != 1 or not items[0].get("plan"):
                raise serializers.ValidationError(
                    "Subscription orders must contain exactly one plan item."
                )
        return attrs

    def create(self, validated_data):
        from apps.courses.models import Course

        user = self.context["request"].user
        items_data = validated_data.pop("items")
        coupon_code = validated_data.pop("coupon_code", None)
        order_type = validated_data["order_type"]

        order = Order.objects.create(user=user, order_type=order_type)

        for item_data in items_data:
            course_id = item_data.get("course")
            plan_id = item_data.get("plan")

            if course_id:
                try:
                    course = Course.objects.get(id=course_id, status=Course.Status.PUBLISHED)
                except Course.DoesNotExist:
                    order.delete()
                    raise serializers.ValidationError(
                        {"items": f"Course {course_id} not found or not published."}
                    )
                # Check if user is already enrolled
                from apps.progress.models import Enrollment

                if Enrollment.objects.filter(
                    student=user, course=course, is_active=True
                ).exists():
                    order.delete()
                    raise serializers.ValidationError(
                        {"items": f"You are already enrolled in '{course.title}'."}
                    )
                OrderItem.objects.create(
                    order=order,
                    course=course,
                    price=course.price,
                    quantity=1,
                )
            elif plan_id:
                try:
                    plan = SubscriptionPlan.objects.get(id=plan_id, is_active=True)
                except SubscriptionPlan.DoesNotExist:
                    order.delete()
                    raise serializers.ValidationError(
                        {"items": f"Subscription plan {plan_id} not found or inactive."}
                    )
                OrderItem.objects.create(
                    order=order,
                    plan=plan,
                    price=plan.price,
                    quantity=1,
                )

        # Apply coupon if provided
        if coupon_code:
            try:
                coupon = Coupon.objects.get(code=coupon_code.upper())
            except Coupon.DoesNotExist:
                pass  # Silently ignore invalid coupon during order creation
            else:
                if coupon.is_valid_for_user(user):
                    order.coupon = coupon
                    order.save(update_fields=["coupon", "updated_at"])

        order.calculate_totals()
        return order


# ──────────────────────────────────────────────
# Payment
# ──────────────────────────────────────────────


class PaymentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source="order.order_number", read_only=True)

    class Meta:
        model = Payment
        fields = [
            "id",
            "order",
            "order_number",
            "payment_method",
            "gateway_transaction_id",
            "amount",
            "currency",
            "status",
            "paid_at",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "gateway_transaction_id",
            "amount",
            "currency",
            "status",
            "paid_at",
            "created_at",
        ]


class InitiatePaymentSerializer(serializers.Serializer):
    """Validates payment initiation request."""

    order_id = serializers.UUIDField()
    payment_method = serializers.ChoiceField(choices=Payment.PaymentMethod.choices)

    def validate_order_id(self, value):
        user = self.context["request"].user
        try:
            order = Order.objects.get(id=value, user=user)
        except Order.DoesNotExist:
            raise serializers.ValidationError("Order not found.")
        if order.status != Order.Status.PENDING:
            raise serializers.ValidationError(
                f"Cannot pay for an order with status '{order.status}'."
            )
        if order.total <= Decimal("0.00"):
            raise serializers.ValidationError("Order total must be greater than zero.")
        return value


# ──────────────────────────────────────────────
# Subscription
# ──────────────────────────────────────────────


class SubscriptionSerializer(serializers.ModelSerializer):
    plan_name = serializers.CharField(source="plan.name", read_only=True)
    plan_slug = serializers.SlugField(source="plan.slug", read_only=True)
    is_active = serializers.BooleanField(read_only=True)

    class Meta:
        model = Subscription
        fields = [
            "id",
            "user",
            "plan",
            "plan_name",
            "plan_slug",
            "order",
            "status",
            "starts_at",
            "expires_at",
            "auto_renew",
            "cancelled_at",
            "is_active",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "user",
            "plan",
            "order",
            "status",
            "starts_at",
            "expires_at",
            "cancelled_at",
            "created_at",
        ]


# ──────────────────────────────────────────────
# Coupon
# ──────────────────────────────────────────────


class CouponSerializer(serializers.ModelSerializer):
    is_valid = serializers.BooleanField(read_only=True)

    class Meta:
        model = Coupon
        fields = [
            "id",
            "code",
            "discount_type",
            "discount_value",
            "min_purchase",
            "max_uses",
            "used_count",
            "max_uses_per_user",
            "valid_from",
            "valid_until",
            "applicable_courses",
            "applicable_plans",
            "is_active",
            "is_valid",
            "created_at",
        ]
        read_only_fields = ["id", "used_count", "created_at"]


class ApplyCouponSerializer(serializers.Serializer):
    """Validates a coupon application to an order."""

    code = serializers.CharField(max_length=50)
    order_id = serializers.UUIDField()

    def validate(self, attrs):
        user = self.context["request"].user
        code = attrs["code"].upper()

        try:
            coupon = Coupon.objects.get(code=code)
        except Coupon.DoesNotExist:
            raise serializers.ValidationError({"code": "Invalid coupon code."})

        if not coupon.is_valid_for_user(user):
            raise serializers.ValidationError(
                {"code": "This coupon is not valid or has been fully used."}
            )

        try:
            order = Order.objects.get(id=attrs["order_id"], user=user)
        except Order.DoesNotExist:
            raise serializers.ValidationError({"order_id": "Order not found."})

        if order.status != Order.Status.PENDING:
            raise serializers.ValidationError(
                {"order_id": "Coupon can only be applied to pending orders."}
            )

        # Check coupon applicability
        if order.order_type == Order.OrderType.COURSE:
            course_ids = order.items.filter(course__isnull=False).values_list(
                "course_id", flat=True
            )
            if coupon.applicable_courses.exists():
                applicable_ids = set(
                    coupon.applicable_courses.values_list("id", flat=True)
                )
                if not set(course_ids) & applicable_ids:
                    raise serializers.ValidationError(
                        {"code": "This coupon is not applicable to the courses in this order."}
                    )
        elif order.order_type == Order.OrderType.SUBSCRIPTION:
            plan_ids = order.items.filter(plan__isnull=False).values_list(
                "plan_id", flat=True
            )
            if coupon.applicable_plans.exists():
                applicable_ids = set(
                    coupon.applicable_plans.values_list("id", flat=True)
                )
                if not set(plan_ids) & applicable_ids:
                    raise serializers.ValidationError(
                        {"code": "This coupon is not applicable to the plan in this order."}
                    )

        if coupon.min_purchase and order.subtotal < coupon.min_purchase:
            raise serializers.ValidationError(
                {"code": f"Minimum purchase of {coupon.min_purchase} {order.currency} required."}
            )

        attrs["coupon"] = coupon
        attrs["order"] = order
        return attrs


# ──────────────────────────────────────────────
# Invoice
# ──────────────────────────────────────────────


class InvoiceSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source="order.order_number", read_only=True)
    user_email = serializers.EmailField(source="user.email", read_only=True)
    total = serializers.DecimalField(
        source="order.total", max_digits=10, decimal_places=2, read_only=True
    )

    class Meta:
        model = Invoice
        fields = [
            "id",
            "invoice_number",
            "order",
            "order_number",
            "user",
            "user_email",
            "total",
            "pdf_file",
            "issued_at",
            "due_date",
            "status",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "invoice_number",
            "order",
            "user",
            "pdf_file",
            "issued_at",
            "created_at",
        ]
