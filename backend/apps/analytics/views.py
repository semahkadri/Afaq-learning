"""Analytics views for admin dashboard."""

from datetime import timedelta

from django.db.models import Count, Sum
from django.utils import timezone
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from core.permissions import IsAdmin, IsInstructorOrAdmin

from .models import CourseMetric, PlatformMetric
from .serializers import CourseMetricSerializer, DashboardSerializer, PlatformMetricSerializer


class AdminDashboardView(APIView):
    """Admin analytics dashboard."""

    permission_classes = [permissions.IsAuthenticated, IsAdmin]

    def get(self, request):
        from apps.accounts.models import CustomUser
        from apps.courses.models import Course
        from apps.payments.models import Order, Payment
        from apps.progress.models import Enrollment

        today = timezone.now().date()
        thirty_days_ago = today - timedelta(days=30)

        total_users = CustomUser.objects.filter(is_active=True).count()
        total_courses = Course.objects.filter(status="published").count()
        total_enrollments = Enrollment.objects.filter(is_active=True).count()
        total_revenue = Payment.objects.filter(
            status="completed"
        ).aggregate(total=Sum("amount"))["total"] or 0

        new_users_today = CustomUser.objects.filter(created_at__date=today).count()
        new_enrollments_today = Enrollment.objects.filter(enrolled_at__date=today).count()
        revenue_today = Payment.objects.filter(
            status="completed", paid_at__date=today
        ).aggregate(total=Sum("amount"))["total"] or 0

        # Top courses by enrollment
        top_courses = list(
            Course.objects.filter(status="published")
            .order_by("-enrollment_count")[:10]
            .values("id", "title", "enrollment_count", "rating_avg")
        )

        # Revenue chart (last 30 days)
        revenue_chart = []
        for i in range(30):
            date = today - timedelta(days=29 - i)
            daily = Payment.objects.filter(
                status="completed", paid_at__date=date
            ).aggregate(total=Sum("amount"))["total"] or 0
            revenue_chart.append({"date": str(date), "revenue": float(daily)})

        # Enrollment chart (last 30 days)
        enrollment_chart = []
        for i in range(30):
            date = today - timedelta(days=29 - i)
            count = Enrollment.objects.filter(enrolled_at__date=date).count()
            enrollment_chart.append({"date": str(date), "enrollments": count})

        data = {
            "total_users": total_users,
            "total_courses": total_courses,
            "total_enrollments": total_enrollments,
            "total_revenue": total_revenue,
            "new_users_today": new_users_today,
            "new_enrollments_today": new_enrollments_today,
            "revenue_today": revenue_today,
            "active_users_today": new_users_today,
            "top_courses": top_courses,
            "revenue_chart": revenue_chart,
            "enrollment_chart": enrollment_chart,
        }

        return Response(data)


class RevenueAnalyticsView(APIView):
    """Revenue analytics."""

    permission_classes = [permissions.IsAuthenticated, IsAdmin]

    def get(self, request):
        from apps.payments.models import Payment

        period = request.query_params.get("period", "30")
        days = int(period)
        start_date = timezone.now().date() - timedelta(days=days)

        payments = Payment.objects.filter(
            status="completed", paid_at__date__gte=start_date
        )

        by_method = list(
            payments.values("payment_method").annotate(
                total=Sum("amount"), count=Count("id")
            )
        )

        total = payments.aggregate(total=Sum("amount"))["total"] or 0

        return Response({
            "total_revenue": total,
            "by_payment_method": by_method,
            "period_days": days,
        })


class CourseAnalyticsView(APIView):
    """Course performance analytics."""

    permission_classes = [permissions.IsAuthenticated, IsInstructorOrAdmin]

    def get(self, request):
        from apps.courses.models import Course
        from apps.progress.models import Enrollment

        course_id = request.query_params.get("course")
        if course_id:
            metrics = CourseMetric.objects.filter(
                course_id=course_id
            ).order_by("-date")[:30]
            return Response(CourseMetricSerializer(metrics, many=True).data)

        # Instructor's courses summary
        if request.user.role == "instructor":
            courses = Course.objects.filter(instructor=request.user, status="published")
        else:
            courses = Course.objects.filter(status="published")

        data = list(
            courses.values("id", "title", "enrollment_count", "rating_avg", "rating_count")
            .order_by("-enrollment_count")[:50]
        )
        return Response(data)


class UserAnalyticsView(APIView):
    """User analytics."""

    permission_classes = [permissions.IsAuthenticated, IsAdmin]

    def get(self, request):
        from apps.accounts.models import CustomUser

        today = timezone.now().date()
        thirty_days_ago = today - timedelta(days=30)

        by_role = list(
            CustomUser.objects.filter(is_active=True)
            .values("role")
            .annotate(count=Count("id"))
        )

        registration_trend = []
        for i in range(30):
            date = today - timedelta(days=29 - i)
            count = CustomUser.objects.filter(created_at__date=date).count()
            registration_trend.append({"date": str(date), "count": count})

        return Response({
            "by_role": by_role,
            "total_active": CustomUser.objects.filter(is_active=True).count(),
            "registration_trend": registration_trend,
        })


class PlatformMetricsView(generics.ListAPIView):
    """Historical platform metrics."""

    serializer_class = PlatformMetricSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdmin]

    def get_queryset(self):
        days = int(self.request.query_params.get("days", "30"))
        start_date = timezone.now().date() - timedelta(days=days)
        return PlatformMetric.objects.filter(date__gte=start_date)
