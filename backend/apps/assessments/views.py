"""Views for the assessments app."""

from django.db.models import Count, Sum
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from core.permissions import IsInstructorOrAdmin

from .models import (
    Assignment,
    AssignmentSubmission,
    Question,
    Quiz,
    QuizAttempt,
)
from .serializers import (
    AssignmentGradeSerializer,
    AssignmentSerializer,
    AssignmentSubmissionSerializer,
    QuestionSerializer,
    QuizAttemptSerializer,
    QuizCreateSerializer,
    QuizDetailSerializer,
    QuizSerializer,
    QuizSubmitSerializer,
)


# ──────────────────────────────────────────────────────
# Quiz ViewSet (Student-facing)
# ──────────────────────────────────────────────────────


class QuizViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Student-facing quiz endpoints.

    list   -- GET  /quizzes/?course=<uuid>
    retrieve -- GET  /quizzes/<uuid>/
    start  -- POST /quizzes/<uuid>/start/
    submit -- POST /quizzes/<uuid>/submit/
    my_attempts -- GET /quizzes/<uuid>/my-attempts/
    """

    permission_classes = [permissions.IsAuthenticated]
    lookup_field = "pk"

    def get_serializer_class(self):
        if self.action == "retrieve":
            return QuizDetailSerializer
        return QuizSerializer

    def get_queryset(self):
        qs = Quiz.objects.filter(is_active=True).annotate(
            questions_count_ann=Count("questions"),
            total_points_ann=Sum("questions__points"),
        )
        course_id = self.request.query_params.get("course")
        if course_id:
            qs = qs.filter(course_id=course_id)
        lesson_id = self.request.query_params.get("lesson")
        if lesson_id:
            qs = qs.filter(lesson_id=lesson_id)
        return qs

    # -- custom actions --

    @action(detail=True, methods=["post"], url_path="start")
    def start_attempt(self, request, pk=None):
        """Create a new quiz attempt (start the quiz)."""
        quiz = self.get_object()
        student = request.user

        # Check max attempts
        if quiz.max_attempts > 0:
            attempt_count = QuizAttempt.objects.filter(
                quiz=quiz, student=student,
            ).count()
            if attempt_count >= quiz.max_attempts:
                return Response(
                    {"detail": "Maximum attempts reached for this quiz."},
                    status=status.HTTP_403_FORBIDDEN,
                )

        # Check for an existing in-progress attempt
        in_progress = QuizAttempt.objects.filter(
            quiz=quiz, student=student, completed_at__isnull=True,
        ).first()
        if in_progress:
            serializer = QuizAttemptSerializer(in_progress)
            return Response(serializer.data, status=status.HTTP_200_OK)

        attempt = QuizAttempt.objects.create(
            quiz=quiz,
            student=student,
            total_points=quiz.total_points,
        )
        serializer = QuizAttemptSerializer(attempt)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"], url_path="submit")
    def submit_attempt(self, request, pk=None):
        """Submit answers and auto-grade the quiz attempt."""
        quiz = self.get_object()
        student = request.user

        # Find the in-progress attempt
        attempt = QuizAttempt.objects.filter(
            quiz=quiz, student=student, completed_at__isnull=True,
        ).first()
        if not attempt:
            return Response(
                {"detail": "No in-progress attempt found. Start the quiz first."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = QuizSubmitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        submitted_answers = serializer.validated_data["answers"]
        time_spent = serializer.validated_data.get("time_spent", 0)

        # Auto-grade
        score, results = self._grade_quiz(quiz, submitted_answers)
        total_points = quiz.total_points
        percentage = round((score / total_points) * 100, 2) if total_points > 0 else 0
        passed = percentage >= quiz.passing_score

        attempt.answers = results
        attempt.score = score
        attempt.total_points = total_points
        attempt.percentage = percentage
        attempt.passed = passed
        attempt.time_spent = time_spent
        attempt.completed_at = timezone.now()
        attempt.save()

        return Response(QuizAttemptSerializer(attempt).data, status=status.HTTP_200_OK)

    @action(detail=True, methods=["get"], url_path="my-attempts")
    def my_attempts(self, request, pk=None):
        """List the current student's attempts for this quiz."""
        quiz = self.get_object()
        attempts = QuizAttempt.objects.filter(quiz=quiz, student=request.user)
        serializer = QuizAttemptSerializer(attempts, many=True)
        return Response(serializer.data)

    # -- grading helpers --

    @staticmethod
    def _grade_quiz(quiz, submitted_answers):
        """
        Auto-grade MCQ and True/False questions.
        Fill-blank is graded by case-insensitive comparison.
        Short-answer and matching are left ungraded (0 points, flagged for review).

        Returns (score, results_dict).
        results_dict is keyed by question ID with grading details.
        """
        questions = quiz.questions.prefetch_related("answers").all()
        total_score = 0
        results = {}

        for question in questions:
            q_id = str(question.id)
            student_answer = submitted_answers.get(q_id, "")
            entry = {
                "question_type": question.question_type,
                "student_answer": student_answer,
                "correct": False,
                "points_earned": 0,
                "points_possible": question.points,
            }

            if question.question_type in ("mcq", "true_false"):
                correct_answer_ids = set(
                    str(a.id) for a in question.answers.filter(is_correct=True)
                )
                if student_answer in correct_answer_ids:
                    entry["correct"] = True
                    entry["points_earned"] = question.points
                    total_score += question.points

            elif question.question_type == "fill_blank":
                correct_texts = [
                    a.text.strip().lower()
                    for a in question.answers.filter(is_correct=True)
                ]
                if student_answer.strip().lower() in correct_texts:
                    entry["correct"] = True
                    entry["points_earned"] = question.points
                    total_score += question.points

            else:
                # short_answer, matching -- require manual review
                entry["needs_review"] = True

            results[q_id] = entry

        return total_score, results


# ──────────────────────────────────────────────────────
# Question ViewSet (Instructor CRUD)
# ──────────────────────────────────────────────────────


class QuestionViewSet(viewsets.ModelViewSet):
    """
    CRUD for questions (instructor / admin only).

    Filterable by quiz via query param ?quiz=<uuid>.
    """

    serializer_class = QuestionSerializer
    permission_classes = [permissions.IsAuthenticated, IsInstructorOrAdmin]

    def get_queryset(self):
        qs = Question.objects.select_related("quiz").prefetch_related("answers")
        quiz_id = self.request.query_params.get("quiz")
        if quiz_id:
            qs = qs.filter(quiz_id=quiz_id)
        return qs


# ──────────────────────────────────────────────────────
# Instructor Quiz ViewSet (Full CRUD with nested questions)
# ──────────────────────────────────────────────────────


class InstructorQuizViewSet(viewsets.ModelViewSet):
    """
    Full CRUD for quizzes with nested question/answer creation.
    Restricted to instructors and admins.
    """

    permission_classes = [permissions.IsAuthenticated, IsInstructorOrAdmin]

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return QuizCreateSerializer
        if self.action == "retrieve":
            return QuizDetailSerializer
        return QuizSerializer

    def get_queryset(self):
        qs = Quiz.objects.prefetch_related("questions__answers")
        course_id = self.request.query_params.get("course")
        if course_id:
            qs = qs.filter(course_id=course_id)
        return qs

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        # For instructor retrieve, use full detail with correct answers
        serializer = QuizCreateSerializer(instance)
        return Response(serializer.data)

    @action(detail=True, methods=["get"], url_path="attempts")
    def list_attempts(self, request, pk=None):
        """List all student attempts for a quiz (instructor view)."""
        quiz = self.get_object()
        attempts = QuizAttempt.objects.filter(quiz=quiz).select_related("student")
        serializer = QuizAttemptSerializer(attempts, many=True)
        return Response(serializer.data)


# ──────────────────────────────────────────────────────
# Assignment ViewSet
# ──────────────────────────────────────────────────────


class AssignmentViewSet(viewsets.ModelViewSet):
    """
    Assignment CRUD.

    - Instructors/admins: full CRUD.
    - Students: list and retrieve only, plus a submit action.
    """

    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        return AssignmentSerializer

    def get_queryset(self):
        qs = Assignment.objects.select_related("lesson")
        lesson_id = self.request.query_params.get("lesson")
        if lesson_id:
            qs = qs.filter(lesson_id=lesson_id)
        course_id = self.request.query_params.get("course")
        if course_id:
            qs = qs.filter(lesson__chapter__course_id=course_id)
        return qs

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [permissions.IsAuthenticated(), IsInstructorOrAdmin()]
        return [permissions.IsAuthenticated()]

    @action(detail=True, methods=["post"], url_path="submit")
    def submit(self, request, pk=None):
        """Student submits work for an assignment."""
        assignment = self.get_object()
        student = request.user

        # Check for existing submission
        existing = AssignmentSubmission.objects.filter(
            assignment=assignment, student=student,
        ).first()
        if existing:
            return Response(
                {"detail": "You have already submitted this assignment."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Check due date
        if assignment.due_date and timezone.now() > assignment.due_date:
            if not assignment.allow_late:
                return Response(
                    {"detail": "The due date for this assignment has passed."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        serializer = AssignmentSubmissionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(assignment=assignment, student=student)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["get"], url_path="my-submission")
    def my_submission(self, request, pk=None):
        """Get the current student's submission for this assignment."""
        assignment = self.get_object()
        submission = AssignmentSubmission.objects.filter(
            assignment=assignment, student=request.user,
        ).first()
        if not submission:
            return Response(
                {"detail": "No submission found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = AssignmentSubmissionSerializer(submission)
        return Response(serializer.data)


# ──────────────────────────────────────────────────────
# Assignment Submission ViewSet (Instructor grading)
# ──────────────────────────────────────────────────────


class AssignmentSubmissionViewSet(viewsets.ReadOnlyModelViewSet):
    """
    List and retrieve assignment submissions (instructor / admin).

    grade -- POST /submissions/<uuid>/grade/
    """

    serializer_class = AssignmentSubmissionSerializer
    permission_classes = [permissions.IsAuthenticated, IsInstructorOrAdmin]

    def get_queryset(self):
        qs = AssignmentSubmission.objects.select_related(
            "assignment", "student", "graded_by",
        )
        assignment_id = self.request.query_params.get("assignment")
        if assignment_id:
            qs = qs.filter(assignment_id=assignment_id)
        return qs

    @action(detail=True, methods=["post"], url_path="grade")
    def grade(self, request, pk=None):
        """Grade a student's submission."""
        submission = self.get_object()
        serializer = AssignmentGradeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        submission.score = serializer.validated_data["score"]
        submission.feedback = serializer.validated_data.get("feedback", "")
        submission.graded_by = request.user
        submission.graded_at = timezone.now()
        submission.save(update_fields=[
            "score", "feedback", "graded_by", "graded_at", "updated_at",
        ])

        return Response(
            AssignmentSubmissionSerializer(submission).data,
            status=status.HTTP_200_OK,
        )
