"""Celery tasks for the payments app."""

import io
import logging
from datetime import timedelta

from celery import shared_task
from django.conf import settings
from django.core.files.base import ContentFile
from django.utils import timezone

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def generate_invoice_pdf(self, invoice_id: str):
    """
    Generate a PDF for a given invoice and attach it to the Invoice record.

    Uses ReportLab to build a simple professional invoice PDF. Falls back to
    a text-based PDF if ReportLab is not available.
    """
    from apps.payments.models import Invoice

    try:
        invoice = Invoice.objects.select_related("order__user", "order").prefetch_related(
            "order__items__course", "order__items__plan"
        ).get(id=invoice_id)
    except Invoice.DoesNotExist:
        logger.error("Invoice %s not found for PDF generation.", invoice_id)
        return

    try:
        from reportlab.lib import colors
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
        from reportlab.lib.units import cm, mm
        from reportlab.platypus import (
            Paragraph,
            SimpleDocTemplate,
            Spacer,
            Table,
            TableStyle,
        )

        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=2 * cm,
            leftMargin=2 * cm,
            topMargin=2 * cm,
            bottomMargin=2 * cm,
        )

        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            "InvoiceTitle",
            parent=styles["Heading1"],
            fontSize=24,
            spaceAfter=12,
        )

        elements = []

        # Header
        elements.append(Paragraph("AFAQ", title_style))
        elements.append(Paragraph(f"Invoice: {invoice.invoice_number}", styles["Heading2"]))
        elements.append(Spacer(1, 6 * mm))

        # Invoice details
        order = invoice.order
        user = invoice.user
        details = [
            f"<b>Date:</b> {invoice.issued_at.strftime('%Y-%m-%d')}",
            f"<b>Order:</b> {order.order_number}",
            f"<b>Customer:</b> {user.full_name} ({user.email})",
            f"<b>Status:</b> {invoice.get_status_display()}",
        ]
        if invoice.due_date:
            details.append(f"<b>Due Date:</b> {invoice.due_date.strftime('%Y-%m-%d')}")

        for detail in details:
            elements.append(Paragraph(detail, styles["Normal"]))
        elements.append(Spacer(1, 10 * mm))

        # Items table
        table_data = [["Item", "Qty", "Price", "Total"]]
        for item in order.items.all():
            name = "Item"
            if item.course:
                name = item.course.title
            elif item.plan:
                name = item.plan.name
            table_data.append([
                name,
                str(item.quantity),
                f"{item.price:.2f} {order.currency}",
                f"{item.line_total:.2f} {order.currency}",
            ])

        table = Table(table_data, colWidths=[9 * cm, 2 * cm, 3 * cm, 3 * cm])
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1a237e")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.whitesmoke),
            ("ALIGN", (1, 0), (-1, -1), "RIGHT"),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, 0), 11),
            ("BOTTOMPADDING", (0, 0), (-1, 0), 10),
            ("TOPPADDING", (0, 0), (-1, 0), 10),
            ("BACKGROUND", (0, 1), (-1, -1), colors.HexColor("#f5f5f5")),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("FONTSIZE", (0, 1), (-1, -1), 10),
            ("BOTTOMPADDING", (0, 1), (-1, -1), 8),
            ("TOPPADDING", (0, 1), (-1, -1), 8),
        ]))
        elements.append(table)
        elements.append(Spacer(1, 6 * mm))

        # Totals
        totals_data = [
            ["Subtotal:", f"{order.subtotal:.2f} {order.currency}"],
        ]
        if order.discount > 0:
            totals_data.append(["Discount:", f"-{order.discount:.2f} {order.currency}"])
        if order.tax > 0:
            totals_data.append(["Tax:", f"{order.tax:.2f} {order.currency}"])
        totals_data.append(["Total:", f"{order.total:.2f} {order.currency}"])

        totals_table = Table(totals_data, colWidths=[13 * cm, 4 * cm])
        totals_table.setStyle(TableStyle([
            ("ALIGN", (0, 0), (-1, -1), "RIGHT"),
            ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 11),
            ("LINEABOVE", (0, -1), (-1, -1), 1, colors.black),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
        ]))
        elements.append(totals_table)

        doc.build(elements)

        pdf_content = buffer.getvalue()
        buffer.close()

    except ImportError:
        # Fallback: generate a minimal text-based PDF without ReportLab
        logger.warning("ReportLab not installed. Generating minimal PDF.")
        order = invoice.order
        user = invoice.user

        lines = [
            f"Invoice: {invoice.invoice_number}",
            f"Date: {invoice.issued_at.strftime('%Y-%m-%d')}",
            f"Order: {order.order_number}",
            f"Customer: {user.full_name} ({user.email})",
            "",
        ]
        for item in order.items.all():
            name = "Item"
            if item.course:
                name = item.course.title
            elif item.plan:
                name = item.plan.name
            lines.append(f"  {name} x{item.quantity} - {item.line_total:.2f} {order.currency}")
        lines.extend([
            "",
            f"Subtotal: {order.subtotal:.2f} {order.currency}",
            f"Discount: -{order.discount:.2f} {order.currency}",
            f"Tax: {order.tax:.2f} {order.currency}",
            f"Total: {order.total:.2f} {order.currency}",
        ])
        text_content = "\n".join(lines)

        # Build a minimal PDF manually
        pdf_lines = [
            b"%PDF-1.4",
            b"1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj",
            b"2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj",
            b"3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>endobj",
            b"4 0 obj<</Type/Font/Subtype/Type1/BaseFont/Courier>>endobj",
        ]
        stream_content = ""
        y = 750
        for line in text_content.split("\n"):
            escaped = line.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
            stream_content += f"BT /F1 10 Tf 50 {y} Td ({escaped}) Tj ET\n"
            y -= 14

        stream_bytes = stream_content.encode("latin-1", errors="replace")
        pdf_lines.append(
            f"5 0 obj<</Length {len(stream_bytes)}>>stream\n".encode()
            + stream_bytes
            + b"\nendstream\nendobj"
        )

        xref_offset = sum(len(l) + 1 for l in pdf_lines)
        pdf_lines.append(b"xref\n0 6")
        pdf_lines.append(b"0000000000 65535 f ")
        offset = len(pdf_lines[0]) + 1
        for i in range(1, 6):
            pdf_lines.append(f"{offset:010d} 00000 n ".encode())
            offset += len(pdf_lines[i]) + 1

        pdf_lines.append(b"trailer<</Size 6/Root 1 0 R>>")
        pdf_lines.append(f"startxref\n{xref_offset}".encode())
        pdf_lines.append(b"%%EOF")

        pdf_content = b"\n".join(pdf_lines)

    filename = f"{invoice.invoice_number}.pdf"
    invoice.pdf_file.save(filename, ContentFile(pdf_content), save=True)

    logger.info("Invoice PDF generated: %s", invoice.invoice_number)


@shared_task
def check_subscription_expiry():
    """
    Check for expired subscriptions and update their status.

    Runs periodically (configured in Celery beat schedule).
    """
    from apps.payments.models import Subscription

    now = timezone.now()
    expired_subs = Subscription.objects.filter(
        status=Subscription.Status.ACTIVE,
        expires_at__lte=now,
    )

    count = 0
    for subscription in expired_subs.select_related("user", "plan"):
        subscription.expire()
        count += 1
        logger.info(
            "Subscription expired: user=%s, plan=%s",
            subscription.user.email,
            subscription.plan.name,
        )

    if count:
        logger.info("Expired %d subscriptions.", count)

    return count


@shared_task(bind=True, max_retries=5, default_retry_delay=30)
def process_payment_webhook(self, gateway: str, payload: dict):
    """
    Process a payment webhook asynchronously.

    This allows webhook endpoints to return quickly while processing
    happens in the background. Retries on failure.
    """
    try:
        if gateway == "stripe":
            from apps.payments.webhooks import handle_stripe_event
            handle_stripe_event(payload)
        elif gateway == "flouci":
            from apps.payments.webhooks import handle_flouci_webhook
            handle_flouci_webhook(payload)
        elif gateway == "konnect":
            from apps.payments.webhooks import handle_konnect_webhook
            handle_konnect_webhook(payload)
        else:
            logger.error("Unknown payment gateway: %s", gateway)
            return

        logger.info("Webhook processed successfully: gateway=%s", gateway)
    except Exception as exc:
        logger.exception("Error processing %s webhook.", gateway)
        raise self.retry(exc=exc)
