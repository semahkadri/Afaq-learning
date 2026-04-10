"""Serializers for the assessments app."""

from rest_framework import serializers

from .models import (
    Answer,
    Assignment,
    AssignmentSubmission,
    Question,
    Quiz,
    QuizAttempt,
)


# ──────────────────────────────────────────────
# Answer
# ──────────────────────────────────────────────


class AnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ["id", "text", "text_ar", "is_correct", "order"]
        read_only_fields = ["id"]


class AnswerStudentSerializer(serializers.ModelSerializer):
    """Answer serializer for students -- hides is_correct."""

    class Meta:
        model = Answer
        fields = ["id", "text", "text_ar", "order"]
        read_only_fields = ["id"]


# ──────────────────────────────────────────────
# Question
# ──────────────────────────────────────────────


class QuestionSerializer(serializers.ModelSerializer):
    answers = AnswerSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = [
            "id", "quiz", "question_type", "text", "text_ar",
            "image", "explanation", "points", "order", "difficulty",
            "answers",
        ]
        read_only_fields = ["id"]


class QuestionStudentSerializer(serializers.ModelSerializer):
    """Question serializer for students -- hides explanation and correct answers."""

    answers = AnswerStudentSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = [
            "id", "question_type", "text", "text_ar",
            "image", "points", "order", "difficulty",
            "answers",
        ]
        read_only_fields = ["id"]


# ──────────────────────────────────────────────
# Quiz
# ──────────────────────────────────────────────


class QuizSerializer(serializers.ModelSerializer):
    questions_count = serializers.IntegerField(read_only=True)
    total_points = serializers.IntegerField(read_only=True)

    class Meta:
        model = Quiz
        fields = [
            "id", "lesson", "course", "title", "description",
            "quiz_type", "time_limit", "passing_score", "max_attempts",
            "randomize_questions", "randomize_answers", "show_correct_answers",
            "is_active", "questions_count", "total_points",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class QuizDetailSerializer(serializers.ModelSerializer):
    """Quiz with nested questions and answers (student view)."""

    questions = QuestionStudentSerializer(many=True, read_only=True)
    questions_count = serializers.IntegerField(read_only=True)
    total_points = serializers.IntegerField(read_only=True)

    class Meta:
        model = Quiz
        fields = [
            "id", "lesson", "course", "title", "description",
            "quiz_type", "time_limit", "passing_score", "max_attempts",
            "randomize_questions", "randomize_answers", "show_correct_answers",
            "is_active", "questions_count", "total_points",
            "questions", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


# ──────────────────────────────────────────────
# Quiz Create / Update (Instructor)
# ──────────────────────────────────────────────


class AnswerCreateSerializer(serializers.ModelSerializer):
    id = serializers.UUIDField(required=False)

    class Meta:
        model = Answer
        fields = ["id", "text", "text_ar", "is_correct", "order"]


class QuestionCreateSerializer(serializers.ModelSerializer):
    id = serializers.UUIDField(required=False)
    answers = AnswerCreateSerializer(many=True, required=False)

    class Meta:
        model = Question
        fields = [
            "id", "question_type", "text", "text_ar",
            "image", "explanation", "points", "order", "difficulty",
            "answers",
        ]


class QuizCreateSerializer(serializers.ModelSerializer):
    """Full create/update serializer for instructors, with nested questions."""

    questions = QuestionCreateSerializer(many=True, required=False)

    class Meta:
        model = Quiz
        fields = [
            "id", "lesson", "course", "title", "description",
            "quiz_type", "time_limit", "passing_score", "max_attempts",
            "randomize_questions", "randomize_answers", "show_correct_answers",
            "is_active", "questions",
        ]
        read_only_fields = ["id"]

    def create(self, validated_data):
        questions_data = validated_data.pop("questions", [])
        quiz = Quiz.objects.create(**validated_data)
        self._create_questions(quiz, questions_data)
        return quiz

    def update(self, instance, validated_data):
        questions_data = validated_data.pop("questions", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if questions_data is not None:
            # Remove questions not present in the update payload
            incoming_ids = {
                q["id"] for q in questions_data if "id" in q
            }
            instance.questions.exclude(id__in=incoming_ids).delete()
            self._update_or_create_questions(instance, questions_data)

        return instance

    # -- helpers --

    def _create_questions(self, quiz, questions_data):
        for q_data in questions_data:
            answers_data = q_data.pop("answers", [])
            question = Question.objects.create(quiz=quiz, **q_data)
            self._create_answers(question, answers_data)

    def _update_or_create_questions(self, quiz, questions_data):
        for q_data in questions_data:
            answers_data = q_data.pop("answers", [])
            q_id = q_data.pop("id", None)

            if q_id:
                question, _ = Question.objects.update_or_create(
                    id=q_id, quiz=quiz, defaults=q_data,
                )
            else:
                question = Question.objects.create(quiz=quiz, **q_data)

            if answers_data:
                incoming_ids = {
                    a["id"] for a in answers_data if "id" in a
                }
                question.answers.exclude(id__in=incoming_ids).delete()
                self._update_or_create_answers(question, answers_data)

    def _create_answers(self, question, answers_data):
        Answer.objects.bulk_create([
            Answer(question=question, **a_data) for a_data in answers_data
        ])

    def _update_or_create_answers(self, question, answers_data):
        for a_data in answers_data:
            a_id = a_data.pop("id", None)
            if a_id:
                Answer.objects.update_or_create(
                    id=a_id, question=question, defaults=a_data,
                )
            else:
                Answer.objects.create(question=question, **a_data)


# ──────────────────────────────────────────────
# Quiz Attempt
# ──────────────────────────────────────────────


class QuizAttemptSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = QuizAttempt
        fields = [
            "id", "quiz", "student", "student_name",
            "score", "total_points", "percentage", "passed",
            "started_at", "completed_at", "time_spent", "answers",
            "created_at",
        ]
        read_only_fields = [
            "id", "score", "total_points", "percentage", "passed",
            "started_at", "completed_at", "time_spent", "created_at",
        ]

    def get_student_name(self, obj):
        return obj.student.full_name


class QuizSubmitSerializer(serializers.Serializer):
    """
    Accepts student answers for grading.

    Expected format:
    {
        "answers": {
            "<question_uuid>": "<answer_uuid>",   # MCQ / True-False
            "<question_uuid>": "free text",        # Fill-blank / Short-answer
            ...
        },
        "time_spent": 120   // seconds (optional)
    }
    """

    answers = serializers.DictField(
        child=serializers.CharField(allow_blank=True),
        help_text="Map of question ID to selected answer ID or free-text response",
    )
    time_spent = serializers.IntegerField(required=False, min_value=0, default=0)


# ──────────────────────────────────────────────
# Assignment
# ──────────────────────────────────────────────


class AssignmentSerializer(serializers.ModelSerializer):
    submissions_count = serializers.SerializerMethodField()

    class Meta:
        model = Assignment
        fields = [
            "id", "lesson", "title", "description",
            "due_date", "max_score", "allow_late",
            "submissions_count", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def get_submissions_count(self, obj):
        return obj.submissions.count()


# ──────────────────────────────────────────────
# Assignment Submission
# ──────────────────────────────────────────────


class AssignmentSubmissionSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    graded_by_name = serializers.SerializerMethodField()

    class Meta:
        model = AssignmentSubmission
        fields = [
            "id", "assignment", "student", "student_name",
            "file", "text_content", "score", "feedback",
            "graded_by", "graded_by_name",
            "submitted_at", "graded_at", "created_at",
        ]
        read_only_fields = [
            "id", "student", "score", "feedback",
            "graded_by", "submitted_at", "graded_at", "created_at",
        ]

    def get_student_name(self, obj):
        return obj.student.full_name

    def get_graded_by_name(self, obj):
        if obj.graded_by:
            return obj.graded_by.full_name
        return None


class AssignmentGradeSerializer(serializers.Serializer):
    """Used by instructors to grade a submission."""

    score = serializers.DecimalField(max_digits=7, decimal_places=2, min_value=0)
    feedback = serializers.CharField(required=False, allow_blank=True, default="")
