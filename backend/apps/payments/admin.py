"""Admin configuration for the payments app."""

from django.contrib import admin
from django.utils.html import format_html

from apps.payments.models import (
    Coupon,
    CouponUsage,
    Invoice,
    Order,
    OrderItem,
    Payment,
    Subscription,
    SubscriptionPlan,
)


# ──────────────────────────────────────────────
# Inline Admins
# ──────────────────────────────────────────────


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("id", "line_total", "created_at")
    raw_id_fields = ("course", "plan")

    def line_total(self, obj):
        return f"{obj.line_total:.2f}" if obj.pk else "-"

    line_total.short_description = "Line Total"


class PaymentInline(admin.TabularInline):
    model = Payment
    extra = 0
    readonly_fields = (
        "id",
        "payment_method",
        "gateway_transaction_id",
        "amount",
        "currency",
        "status",
        "paid_at",
        "created_at",
    )
    can_delete = False

    def has_add_permission(self, request, obj=None):
        return False


class CouponUsageInline(admin.TabularInline):
    model = CouponUsage
    extra = 0
    readonly_fields = ("id", "user", "used_at")
    raw_id_fields = ("user",)

    def has_add_permission(self, request, obj=None):
        return False


# ──────────────────────────────────────────────
# Subscription Plan Admin
# ──────────────────────────────────────────────


@admin.register(SubscriptionPlan)
class SubscriptionPlanAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "slug",
        "price",
        "duration_days",
        "is_active",
        "order",
        "created_at",
    )
    list_filter = ("is_active",)
    search_fields = ("name", "name_ar", "slug")
    list_editable = ("is_active", "order")
    prepopulated_fields = {"slug": ("name",)}
    ordering = ("order", "price")
    fieldsets = (
        (None, {
            "fields": ("name", "name_ar", "slug", "description", "description_ar"),
        }),
        ("Pricing", {
            "fields": ("price", "duration_days"),
        }),
        ("Access & Features", {
            "fields": ("features", "level_access"),
        }),
        ("Settings", {
            "fields": ("is_active", "order"),
        }),
    )


# ──────────────────────────────────────────────
# Order Admin
# ──────────────────────────────────────────────


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "order_number",
        "user_email",
        "order_type",
        "status_badge",
        "subtotal",
        "discount",
        "total",
        "currency",
        "created_at",
    )
    list_filter = ("status", "order_type", "currency", "created_at")
    search_fields = ("order_number", "user__email", "user__first_name", "user__last_name")
    readonly_fields = (
        "id",
        "order_number",
        "subtotal",
        "discount",
        "tax",
        "total",
        "created_at",
        "updated_at",
    )
    raw_id_fields = ("user", "coupon")
    inlines = [OrderItemInline, PaymentInline]
    date_hierarchy = "created_at"
    list_per_page = 25

    fieldsets = (
        (None, {
            "fields": ("id", "order_number", "user", "order_type", "status"),
        }),
        ("Financial", {
            "fields": ("subtotal", "discount", "tax", "total", "currency", "coupon"),
        }),
        ("Timestamps", {
            "fields": ("created_at", "updated_at"),
            "classes": ("collapse",),
        }),
    )

    def user_email(self, obj):
        return obj.user.email

    user_email.short_description = "User"
    user_email.admin_order_field = "user__email"

    def status_badge(self, obj):
        colors = {
            "pending": "#ff9800",
            "paid": "#4caf50",
            "failed": "#f44336",
            "refunded": "#9c27b0",
            "cancelled": "#757575",
        }
        color = colors.get(obj.status, "#000")
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.get_status_display(),
        )

    status_badge.short_description = "Status"
    status_badge.admin_order_field = "status"


# ──────────────────────────────────────────────
# Order Item Admin
# ──────────────────────────────────────────────


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ("order_number", "item_name", "price", "quantity", "line_total_display")
    list_filter = ("order__status",)
    search_fields = (
        "order__order_number",
        "course__title",
        "plan__name",
    )
    raw_id_fields = ("order", "course", "plan")
    readonly_fields = ("id", "created_at")

    def order_number(self, obj):
        return obj.order.order_number

    order_number.short_description = "Order"
    order_number.admin_order_field = "order__order_number"

    def item_name(self, obj):
        if obj.course:
            return obj.course.title
        if obj.plan:
            return obj.plan.name
        return "-"

    item_name.short_description = "Item"

    def line_total_display(self, obj):
        return f"{obj.line_total:.2f}"

    line_total_display.short_description = "Line Total"


# ──────────────────────────────────────────────
# Payment Admin
# ──────────────────────────────────────────────


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = (
        "id_short",
        "order_number",
        "payment_method",
        "amount",
        "currency",
        "status_badge",
        "paid_at",
        "created_at",
    )
    list_filter = ("status", "payment_method", "currency", "created_at")
    search_fields = (
        "order__order_number",
        "gateway_transaction_id",
        "order__user__email",
    )
    readonly_fields = (
        "id",
        "gateway_transaction_id",
        "gateway_response",
        "paid_at",
        "created_at",
        "updated_at",
    )
    raw_id_fields = ("order",)
    date_hierarchy = "created_at"
    list_per_page = 25

    fieldsets = (
        (None, {
            "fields": ("id", "order", "payment_method", "status"),
        }),
        ("Financial", {
            "fields": ("amount", "currency"),
        }),
        ("Gateway", {
            "fields": ("gateway_transaction_id", "gateway_response"),
            "classes": ("collapse",),
        }),
        ("Timestamps", {
            "fields": ("paid_at", "created_at", "updated_at"),
            "classes": ("collapse",),
        }),
    )

    def id_short(self, obj):
        return str(obj.id)[:8]

    id_short.short_description = "ID"

    def order_number(self, obj):
        return obj.order.order_number

    order_number.short_description = "Order"
    order_number.admin_order_field = "order__order_number"

    def status_badge(self, obj):
        colors = {
            "pending": "#ff9800",
            "completed": "#4caf50",
            "failed": "#f44336",
            "refunded": "#9c27b0",
        }
        color = colors.get(obj.status, "#000")
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.get_status_display(),
        )

    status_badge.short_description = "Status"
    status_badge.admin_order_field = "status"


# ──────────────────────────────────────────────
# Subscription Admin
# ──────────────────────────────────────────────


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = (
        "user_email",
        "plan_name",
        "status_badge",
        "starts_at",
        "expires_at",
        "auto_renew",
        "created_at",
    )
    list_filter = ("status", "auto_renew", "plan", "created_at")
    search_fields = ("user__email", "user__first_name", "user__last_name", "plan__name")
    readonly_fields = ("id", "cancelled_at", "created_at", "updated_at")
    raw_id_fields = ("user", "plan", "order")
    date_hierarchy = "created_at"
    list_per_page = 25

    fieldsets = (
        (None, {
            "fields": ("id", "user", "plan", "order", "status"),
        }),
        ("Schedule", {
            "fields": ("starts_at", "expires_at", "auto_renew", "cancelled_at"),
        }),
        ("Timestamps", {
            "fields": ("created_at", "updated_at"),
            "classes": ("collapse",),
        }),
    )

    def user_email(self, obj):
        return obj.user.email

    user_email.short_description = "User"
    user_email.admin_order_field = "user__email"

    def plan_name(self, obj):
        return obj.plan.name

    plan_name.short_description = "Plan"
    plan_name.admin_order_field = "plan__name"

    def status_badge(self, obj):
        colors = {
            "active": "#4caf50",
            "expired": "#ff9800",
            "cancelled": "#f44336",
        }
        color = colors.get(obj.status, "#000")
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.get_status_display(),
        )

    status_badge.short_description = "Status"
    status_badge.admin_order_field = "status"


# ──────────────────────────────────────────────
# Coupon Admin
# ──────────────────────────────────────────────


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = (
        "code",
        "discount_type",
        "discount_value",
        "used_count",
        "max_uses",
        "is_active",
        "valid_from",
        "valid_until",
        "is_currently_valid",
    )
    list_filter = ("discount_type", "is_active", "valid_from", "valid_until")
    search_fields = ("code",)
    list_editable = ("is_active",)
    readonly_fields = ("id", "used_count", "created_at", "updated_at")
    filter_horizontal = ("applicable_courses", "applicable_plans")
    inlines = [CouponUsageInline]
    date_hierarchy = "created_at"
    list_per_page = 25

    fieldsets = (
        (None, {
            "fields": ("id", "code", "discount_type", "discount_value", "is_active"),
        }),
        ("Limits", {
            "fields": ("min_purchase", "max_uses", "used_count", "max_uses_per_user"),
        }),
        ("Validity", {
            "fields": ("valid_from", "valid_until"),
        }),
        ("Applicability", {
            "fields": ("applicable_courses", "applicable_plans"),
        }),
        ("Timestamps", {
            "fields": ("created_at", "updated_at"),
            "classes": ("collapse",),
        }),
    )

    def is_currently_valid(self, obj):
        valid = obj.is_valid
        color = "#4caf50" if valid else "#f44336"
        text = "Yes" if valid else "No"
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>', color, text
        )

    is_currently_valid.short_description = "Valid Now"


# ──────────────────────────────────────────────
# Coupon Usage Admin
# ──────────────────────────────────────────────


@admin.register(CouponUsage)
class CouponUsageAdmin(admin.ModelAdmin):
    list_display = ("coupon_code", "user_email", "used_at")
    list_filter = ("coupon", "used_at")
    search_fields = ("coupon__code", "user__email")
    readonly_fields = ("id", "coupon", "user", "used_at", "created_at")
    raw_id_fields = ("coupon", "user")

    def coupon_code(self, obj):
        return obj.coupon.code

    coupon_code.short_description = "Coupon"
    coupon_code.admin_order_field = "coupon__code"

    def user_email(self, obj):
        return obj.user.email

    user_email.short_description = "User"
    user_email.admin_order_field = "user__email"


# ──────────────────────────────────────────────
# Invoice Admin
# ──────────────────────────────────────────────


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = (
        "invoice_number",
        "order_number",
        "user_email",
        "total_display",
        "status_badge",
        "has_pdf",
        "issued_at",
    )
    list_filter = ("status", "issued_at")
    search_fields = (
        "invoice_number",
        "order__order_number",
        "user__email",
    )
    readonly_fields = (
        "id",
        "invoice_number",
        "issued_at",
        "created_at",
        "updated_at",
    )
    raw_id_fields = ("order", "user")
    date_hierarchy = "issued_at"
    list_per_page = 25

    fieldsets = (
        (None, {
            "fields": ("id", "invoice_number", "order", "user", "status"),
        }),
        ("Details", {
            "fields": ("pdf_file", "issued_at", "due_date"),
        }),
        ("Timestamps", {
            "fields": ("created_at", "updated_at"),
            "classes": ("collapse",),
        }),
    )

    def order_number(self, obj):
        return obj.order.order_number

    order_number.short_description = "Order"
    order_number.admin_order_field = "order__order_number"

    def user_email(self, obj):
        return obj.user.email

    user_email.short_description = "User"
    user_email.admin_order_field = "user__email"

    def total_display(self, obj):
        return f"{obj.order.total:.2f} {obj.order.currency}"

    total_display.short_description = "Total"

    def status_badge(self, obj):
        colors = {
            "issued": "#2196f3",
            "paid": "#4caf50",
            "overdue": "#f44336",
        }
        color = colors.get(obj.status, "#000")
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.get_status_display(),
        )

    status_badge.short_description = "Status"
    status_badge.admin_order_field = "status"

    def has_pdf(self, obj):
        if obj.pdf_file:
            return format_html('<span style="color: #4caf50;">Yes</span>')
        return format_html('<span style="color: #f44336;">No</span>')

    has_pdf.short_description = "PDF"
