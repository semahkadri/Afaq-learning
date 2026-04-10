"""User URL routes for the accounts app."""

from django.urls import path

from apps.accounts.views import (
    InstructorDetailView,
    InstructorListView,
    ProfileView,
    UserMeView,
)

app_name = "users"

urlpatterns = [
    path("me/", UserMeView.as_view(), name="me"),
    path("me/profile/", ProfileView.as_view(), name="me-profile"),
    path("instructors/", InstructorListView.as_view(), name="instructor-list"),
    path("instructors/<uuid:id>/", InstructorDetailView.as_view(), name="instructor-detail"),
]
