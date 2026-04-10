"""Analytics URL configuration."""

from django.urls import path

from . import views

urlpatterns = [
    path("admin/analytics/dashboard/", views.AdminDashboardView.as_view(), name="admin-dashboard"),
    path("admin/analytics/revenue/", views.RevenueAnalyticsView.as_view(), name="revenue-analytics"),
    path("admin/analytics/courses/", views.CourseAnalyticsView.as_view(), name="course-analytics"),
    path("admin/analytics/users/", views.UserAnalyticsView.as_view(), name="user-analytics"),
    path("admin/analytics/metrics/", views.PlatformMetricsView.as_view(), name="platform-metrics"),
]
