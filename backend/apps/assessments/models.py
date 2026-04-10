"""Assessment models: quizzes, questions, answers, attempts, assignments."""

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from core.models import BaseModel


class Quiz(BaseModel):
    """A quiz associated with a course and optionally a specific lesson."""

    class QuizType(models.TextChoices):
        PRACTICE = "practice", "Practice"
        GRADED = "graded", "Graded"
        EXAM = "exam", "Exam"

    lesson = models.ForeignKey(
        "courses.Lesson",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="quizzes",
    )
    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.CASCADE,
        related_name="quizzes",
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default="")
    quiz_type = models.CharField(
        max_length=20,
        choices=QuizType.choices,
        default=QuizType.PRACTICE,
        db_index=True,
    )
    time_limit = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text="Time limit in minutes",
    )
    passing_score = models.PositiveIntegerField(
        default=60,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        help_text="Passing score percentage (0-100)",
    )
    max_attempts = models.PositiveIntegerField(
        default=0,
        help_text="Maximum attempts allowed. 0 = unlimited.",
    )
    randomize_questions = models.BooleanField(default=False)
    randomize_answers = models.BooleanField(default=False)
    show_correct_answers = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        verbose_name = "quiz"
        verbose_name_plural = "quizzes"
        ordering = ["-created_at"]

    def __str__(self):
        return self.title

    @property
    def total_points(self):
        """Return total possible points for this quiz."""
        return self.questions.aggregate(total=models.Sum("points"))["total"] or 0

    @property
    def questions_count(self):
        return self.questions.count()


class Question(BaseModel):
    """A question belonging to a quiz."""

    class QuestionType(models.TextChoices):
        MCQ = "mcq", "Multiple Choice"
        TRUE_FALSE = "true_false", "True / False"
        FILL_BLANK = "fill_blank", "Fill in the Blank"
        MATCHING = "matching", "Matching"
        SHORT_ANSWER = "short_answer", "Short Answer"

    class Difficulty(models.TextChoices):
        EASY = "easy", "Easy"
        MEDIUM = "medium", "Medium"
        HARD = "hard", "Hard"

    quiz = models.ForeignKey(
        Quiz,
        on_delete=models.CASCADE,
        related_name="questions",
    )
    question_type = models.CharField(
        max_length=20,
        choices=QuestionType.choices,
        default=QuestionType.MCQ,
        db_index=True,
    )
    text = models.TextField()
    text_ar = models.TextField(blank=True, default="")
    image = models.ImageField(
        upload_to="assessments/questions/%Y/%m/",
        null=True,
        blank=True,
    )
    explanation = models.TextField(blank=True, default="")
    points = models.PositiveIntegerField(default=1)
    order = models.PositiveIntegerField(default=0, db_index=True)
    difficulty = models.CharField(
        max_length=10,
        choices=Difficulty.choices,
        default=Difficulty.MEDIUM,
    )

    class Meta:
        verbose_name = "question"
        verbose_name_plural = "questions"
        ordering = ["order", "created_at"]

    def __str__(self):
        return f"Q{self.order}: {self.text[:80]}"


class Answer(BaseModel):
    """A possible answer for a question."""

    question = models.ForeignKey(
        Question,
        on_delete=models.CASCADE,
        related_name="answers",
    )
    text = models.TextField()
    text_ar = models.TextField(blank=True, default="")
    is_correct = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "answer"
        verbose_name_plural = "answers"
        ordering = ["order", "created_at"]

    def __str__(self):
        marker = "[correct]" if self.is_correct else ""
        return f"{self.text[:60]} {marker}".strip()


class QuizAttempt(BaseModel):
    """Records a student's attempt at a quiz."""

    quiz = models.ForeignKey(
        Quiz,
        on_delete=models.CASCADE,
        related_name="attempts",
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="quiz_attempts",
    )
    score = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    total_points = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    passed = models.BooleanField(default=False)
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    time_spent = models.PositiveIntegerField(
        default=0,
        help_text="Time spent in seconds",
    )
    answers = models.JSONField(
        default=dict,
        blank=True,
        help_text="Student answers keyed by question ID",
    )

    class Meta:
        verbose_name = "quiz attempt"
        verbose_name_plural = "quiz attempts"
        ordering = ["-started_at"]
        indexes = [
            models.Index(fields=["student", "quiz"]),
        ]

    def __str__(self):
        return f"{self.student.email} - {self.quiz.title} ({self.percentage}%)"


class Assignment(BaseModel):
    """An assignment associated with a lesson."""

    lesson = models.ForeignKey(
        "courses.Lesson",
        on_delete=models.CASCADE,
        related_name="assignments",
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default="")
    due_date = models.DateTimeField(null=True, blank=True)
    max_score = models.PositiveIntegerField(default=100)
    allow_late = models.BooleanField(default=False)

    class Meta:
        verbose_name = "assignment"
        verbose_name_plural = "assignments"
        ordering = ["-created_at"]

    def __str__(self):
        return self.title


class AssignmentSubmission(BaseModel):
    """A student's submission for an assignment."""

    assignment = models.ForeignKey(
        Assignment,
        on_delete=models.CASCADE,
        related_name="submissions",
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="assignment_submissions",
    )
    file = models.FileField(
        upload_to="assessments/submissions/%Y/%m/",
        blank=True,
        null=True,
    )
    text_content = models.TextField(blank=True, default="")
    score = models.DecimalField(
        max_digits=7,
        decimal_places=2,
        null=True,
        blank=True,
    )
    feedback = models.TextField(blank=True, default="")
    graded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="graded_submissions",
    )
    submitted_at = models.DateTimeField(auto_now_add=True)
    graded_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = "assignment submission"
        verbose_name_plural = "assignment submissions"
        ordering = ["-submitted_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["assignment", "student"],
                name="unique_assignment_submission",
            ),
        ]

    def __str__(self):
        return f"{self.student.email} - {self.assignment.title}"
