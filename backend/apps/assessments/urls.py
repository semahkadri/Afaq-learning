"""URL configuration for the assessments app."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"quizzes", views.QuizViewSet, basename="quiz")
router.register(r"questions", views.QuestionViewSet, basename="question")
router.register(r"instructor/quizzes", views.InstructorQuizViewSet, basename="instructor-quiz")
router.register(r"assignments", views.AssignmentViewSet, basename="assignment")
router.register(r"submissions", views.AssignmentSubmissionViewSet, basename="submission")

urlpatterns = [
    path("", include(router.urls)),
]
