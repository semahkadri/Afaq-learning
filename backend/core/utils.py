"""Shared utility functions."""

import uuid
from django.utils.text import slugify as django_slugify


def generate_unique_slug(model_class, value, slug_field="slug"):
    """Generate a unique slug for a model instance."""
    slug = django_slugify(value, allow_unicode=True)
    if not slug:
        slug = str(uuid.uuid4())[:8]

    unique_slug = slug
    counter = 1
    while model_class.objects.filter(**{slug_field: unique_slug}).exists():
        unique_slug = f"{slug}-{counter}"
        counter += 1
    return unique_slug


def generate_order_number():
    """Generate a unique order number."""
    return f"ORD-{uuid.uuid4().hex[:12].upper()}"


def generate_certificate_number():
    """Generate a unique certificate verification code."""
    return f"CERT-{uuid.uuid4().hex[:16].upper()}"


def generate_invoice_number():
    """Generate a unique invoice number."""
    from django.utils import timezone
    now = timezone.now()
    return f"INV-{now.strftime('%Y%m')}-{uuid.uuid4().hex[:8].upper()}"
