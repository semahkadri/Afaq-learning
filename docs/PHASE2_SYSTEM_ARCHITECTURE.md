# Phase 2: System Architecture Design
## EduTN — Tunisian Online Learning Platform

---

## 1. ARCHITECTURAL DECISION: MODULAR MONOLITH

### Decision: Modular Monolith (not Microservices)

**Justification:**
- **Team size**: A modular monolith is manageable by a small-to-medium team (3-10 devs)
- **Deployment simplicity**: Single deployment unit, easier CI/CD
- **Transaction integrity**: Shared database = simple transactional consistency
- **Performance**: No network overhead between modules
- **Future-proof**: Clean module boundaries allow extraction to microservices later
- **Cost-effective**: Single server can handle initial scale (10K-50K concurrent users)

**Module Boundaries (Django Apps):**
Each module is a separate Django app with its own models, serializers, views, URLs, and tests. Cross-module communication via Python imports (not HTTP).

---

## 2. HIGH-LEVEL ARCHITECTURE

```
                    ┌──────────────┐
                    │   Nginx      │
                    │ (Reverse     │
                    │  Proxy + SSL)│
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
     ┌────────▼──┐  ┌──────▼─────┐  ┌──▼──────────┐
     │ Angular   │  │ Django     │  │ Django       │
     │ SPA       │  │ REST API   │  │ Channels     │
     │ (Static)  │  │ (Gunicorn) │  │ (Daphne/WS)  │
     └───────────┘  └──────┬─────┘  └──────┬───────┘
                           │               │
              ┌────────────┼───────────────┤
              │            │               │
     ┌────────▼──┐  ┌──────▼─────┐  ┌──────▼──────┐
     │PostgreSQL │  │   Redis    │  │   Celery    │
     │ (Primary  │  │ (Cache +   │  │  Workers    │
     │  Database)│  │  Broker +  │  │ (Background │
     │           │  │  Channels) │  │   Tasks)    │
     └───────────┘  └────────────┘  └─────────────┘
              │
     ┌────────▼─────────┐
     │  S3/MinIO         │
     │  (Media Storage)  │
     │  Videos, PDFs,    │
     │  Images           │
     └───────────────────┘
```

---

## 3. DJANGO PROJECT STRUCTURE

```
backend/
├── config/                    # Project configuration
│   ├── settings/
│   │   ├── base.py           # Shared settings
│   │   ├── development.py    # Dev overrides
│   │   ├── production.py     # Prod overrides
│   │   └── test.py           # Test overrides
│   ├── urls.py               # Root URL configuration
│   ├── asgi.py               # ASGI config (Channels)
│   ├── wsgi.py               # WSGI config (Gunicorn)
│   └── celery.py             # Celery configuration
│
├── apps/
│   ├── accounts/             # User management & auth
│   │   ├── models.py         # CustomUser, Profile, ParentLink
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── permissions.py
│   │   ├── signals.py
│   │   ├── tasks.py          # Email verification, etc.
│   │   ├── managers.py
│   │   └── tests/
│   │
│   ├── courses/              # Course management
│   │   ├── models.py         # Category, Level, Section, Course, Chapter, Lesson
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── filters.py
│   │   ├── signals.py
│   │   └── tests/
│   │
│   ├── content/              # Content delivery
│   │   ├── models.py         # Video, Resource, Article
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── tasks.py          # Video processing
│   │   └── tests/
│   │
│   ├── assessments/          # Quizzes, exams, assignments
│   │   ├── models.py         # Quiz, Question, Answer, Exam, Assignment, Submission
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   └── tests/
│   │
│   ├── progress/             # Progress & analytics tracking
│   │   ├── models.py         # Enrollment, LessonProgress, CourseProgress, Streak
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── tasks.py          # Analytics aggregation
│   │   └── tests/
│   │
│   ├── certificates/         # Certificate generation
│   │   ├── models.py         # CertificateTemplate, IssuedCertificate
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── tasks.py          # PDF generation
│   │   └── tests/
│   │
│   ├── payments/             # Monetization & billing
│   │   ├── models.py         # Order, Payment, Subscription, Coupon, Invoice
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── services.py       # Payment gateway integrations
│   │   ├── webhooks.py       # Payment provider webhooks
│   │   ├── tasks.py          # Invoice generation
│   │   └── tests/
│   │
│   ├── community/            # Forum, reviews, messaging
│   │   ├── models.py         # ForumThread, ForumPost, Review, Message
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   └── tests/
│   │
│   ├── notifications/        # Notification system
│   │   ├── models.py         # Notification, NotificationPreference
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── consumers.py      # WebSocket consumers
│   │   ├── tasks.py          # Email/SMS notifications
│   │   └── tests/
│   │
│   ├── live/                 # Live sessions
│   │   ├── models.py         # LiveSession, Attendance
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── consumers.py      # WebSocket for live chat
│   │   └── tests/
│   │
│   ├── analytics/            # Admin analytics
│   │   ├── models.py         # AggregatedMetric
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── tasks.py          # Periodic aggregation
│   │   └── tests/
│   │
│   └── cms/                  # Content management (articles, pages)
│       ├── models.py         # Article, Page, FAQ, Testimonial
│       ├── serializers.py
│       ├── views.py
│       ├── urls.py
│       └── tests/
│
├── core/                     # Shared utilities
│   ├── models.py             # BaseModel (timestamps, soft-delete)
│   ├── permissions.py        # RBAC permission classes
│   ├── pagination.py         # Custom pagination
│   ├── throttling.py         # Rate limiting
│   ├── middleware.py          # Custom middleware
│   ├── exceptions.py         # Custom exception handling
│   ├── utils.py              # Shared utilities
│   └── storage.py            # Custom storage backends
│
├── manage.py
├── requirements/
│   ├── base.txt
│   ├── development.txt
│   ├── production.txt
│   └── test.txt
└── pytest.ini
```

---

## 4. DATABASE SCHEMA (ERD)

### 4.1 Accounts Module

```
┌─────────────────────────┐
│       CustomUser         │
├─────────────────────────┤
│ id (UUID, PK)           │
│ email (unique)          │
│ phone (unique, nullable)│
│ password (hashed)       │
│ first_name              │
│ last_name               │
│ role (enum: student,    │
│   instructor, parent,   │
│   institution, admin)   │
│ avatar                  │
│ is_active               │
│ is_verified             │
│ date_joined             │
│ last_login              │
│ language_pref            │
└─────────┬───────────────┘
          │ 1
          │
          │ 1
┌─────────▼───────────────┐
│     StudentProfile       │
├─────────────────────────┤
│ id (UUID, PK)           │
│ user_id (FK, unique)    │
│ level_id (FK)           │
│ section_id (FK, null)   │
│ school_name             │
│ governorate             │
│ bio                     │
│ date_of_birth           │
│ xp_points               │
│ current_streak          │
│ longest_streak          │
└─────────────────────────┘

┌─────────────────────────┐
│   InstructorProfile      │
├─────────────────────────┤
│ id (UUID, PK)           │
│ user_id (FK, unique)    │
│ bio                     │
│ specialization          │
│ qualifications          │
│ years_experience        │
│ is_verified             │
│ rating_avg              │
│ total_students          │
│ total_courses           │
│ payout_info (encrypted) │
└─────────────────────────┘

┌─────────────────────────┐
│      ParentLink          │
├─────────────────────────┤
│ id (UUID, PK)           │
│ parent_id (FK → User)   │
│ student_id (FK → User)  │
│ is_approved              │
│ created_at               │
└─────────────────────────┘
```

### 4.2 Courses Module

```
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│    Category      │     │      Level       │     │     Section      │
├──────────────────┤     ├──────────────────┤     ├──────────────────┤
│ id (UUID, PK)    │     │ id (UUID, PK)    │     │ id (UUID, PK)    │
│ name             │     │ name             │     │ name             │
│ name_ar          │     │ name_ar          │     │ name_ar          │
│ slug             │     │ slug             │     │ slug             │
│ icon             │     │ order            │     │ level_id (FK)    │
│ description      │     │ description      │     │ description      │
│ order            │     └──────────────────┘     └──────────────────┘
└──────────────────┘

┌────────────────────────────┐
│          Course            │
├────────────────────────────┤
│ id (UUID, PK)              │
│ title                      │
│ title_ar                   │
│ slug (unique)              │
│ description                │
│ description_ar             │
│ thumbnail                  │
│ preview_video              │
│ instructor_id (FK → User)  │
│ category_id (FK)           │
│ level_id (FK)              │
│ section_id (FK, nullable)  │
│ price (Decimal)            │
│ discount_price (nullable)  │
│ is_free (Boolean)          │
│ status (draft/review/      │
│   published/archived)      │
│ language                   │
│ objectives (JSON)          │
│ prerequisites (JSON)       │
│ total_duration             │
│ total_lessons              │
│ enrollment_count           │
│ rating_avg                 │
│ rating_count               │
│ is_featured                │
│ published_at               │
│ created_at                 │
│ updated_at                 │
└────────────┬───────────────┘
             │ 1
             │
             │ *
┌────────────▼───────────────┐
│         Chapter            │
├────────────────────────────┤
│ id (UUID, PK)              │
│ course_id (FK)             │
│ title                      │
│ title_ar                   │
│ order                      │
│ description                │
│ is_free_preview            │
└────────────┬───────────────┘
             │ 1
             │
             │ *
┌────────────▼───────────────┐
│          Lesson            │
├────────────────────────────┤
│ id (UUID, PK)              │
│ chapter_id (FK)            │
│ title                      │
│ title_ar                   │
│ slug                       │
│ lesson_type (video/text/   │
│   quiz/live/resource)      │
│ order                      │
│ duration (seconds)         │
│ video_url                  │
│ video_file                 │
│ content_text (Rich Text)   │
│ is_free_preview            │
│ is_downloadable            │
│ created_at                 │
│ updated_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│        Resource            │
├────────────────────────────┤
│ id (UUID, PK)              │
│ lesson_id (FK)             │
│ title                      │
│ file                       │
│ file_type (pdf/doc/zip)    │
│ file_size                  │
│ download_count             │
│ created_at                 │
└────────────────────────────┘
```

### 4.3 Assessments Module

```
┌────────────────────────────┐
│           Quiz             │
├────────────────────────────┤
│ id (UUID, PK)              │
│ lesson_id (FK, nullable)   │
│ course_id (FK)             │
│ title                      │
│ description                │
│ quiz_type (practice/graded/│
│   exam)                    │
│ time_limit (minutes, null) │
│ passing_score (%)          │
│ max_attempts               │
│ randomize_questions        │
│ randomize_answers          │
│ show_correct_answers       │
│ is_active                  │
│ created_at                 │
└────────────┬───────────────┘
             │ 1
             │ *
┌────────────▼───────────────┐
│         Question           │
├────────────────────────────┤
│ id (UUID, PK)              │
│ quiz_id (FK)               │
│ question_type (mcq/tf/     │
│   fill_blank/matching/     │
│   short_answer)            │
│ text                       │
│ text_ar                    │
│ image (nullable)           │
│ explanation                │
│ points                     │
│ order                      │
│ difficulty (easy/med/hard) │
└────────────┬───────────────┘
             │ 1
             │ *
┌────────────▼───────────────┐
│          Answer            │
├────────────────────────────┤
│ id (UUID, PK)              │
│ question_id (FK)           │
│ text                       │
│ text_ar                    │
│ is_correct                 │
│ order                      │
└────────────────────────────┘

┌────────────────────────────┐
│      QuizAttempt           │
├────────────────────────────┤
│ id (UUID, PK)              │
│ quiz_id (FK)               │
│ student_id (FK → User)     │
│ score                      │
│ total_points               │
│ percentage                 │
│ passed                     │
│ started_at                 │
│ completed_at               │
│ time_spent (seconds)       │
│ answers (JSON)             │
└────────────────────────────┘

┌────────────────────────────┐
│       Assignment           │
├────────────────────────────┤
│ id (UUID, PK)              │
│ lesson_id (FK)             │
│ title                      │
│ description                │
│ due_date                   │
│ max_score                  │
│ allow_late                 │
│ created_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│   AssignmentSubmission     │
├────────────────────────────┤
│ id (UUID, PK)              │
│ assignment_id (FK)         │
│ student_id (FK → User)     │
│ file                       │
│ text_content               │
│ score (nullable)           │
│ feedback                   │
│ graded_by (FK → User, null)│
│ submitted_at               │
│ graded_at (nullable)       │
└────────────────────────────┘
```

### 4.4 Progress Module

```
┌────────────────────────────┐
│       Enrollment           │
├────────────────────────────┤
│ id (UUID, PK)              │
│ student_id (FK → User)     │
│ course_id (FK)             │
│ enrolled_at                │
│ completed_at (nullable)    │
│ progress_pct (0-100)       │
│ last_accessed              │
│ source (purchase/sub/free) │
│ is_active                  │
└────────────────────────────┘

┌────────────────────────────┐
│     LessonProgress         │
├────────────────────────────┤
│ id (UUID, PK)              │
│ enrollment_id (FK)         │
│ lesson_id (FK)             │
│ is_completed               │
│ video_position (seconds)   │
│ time_spent (seconds)       │
│ completed_at (nullable)    │
│ last_accessed              │
└────────────────────────────┘

┌────────────────────────────┐
│       UserStreak           │
├────────────────────────────┤
│ id (UUID, PK)              │
│ user_id (FK → User)        │
│ date                       │
│ activity_count             │
└────────────────────────────┘

┌────────────────────────────┐
│       Bookmark             │
├────────────────────────────┤
│ id (UUID, PK)              │
│ user_id (FK → User)        │
│ lesson_id (FK)             │
│ video_timestamp (nullable) │
│ note (nullable)            │
│ created_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│        Note                │
├────────────────────────────┤
│ id (UUID, PK)              │
│ user_id (FK → User)        │
│ lesson_id (FK)             │
│ content                    │
│ video_timestamp (nullable) │
│ created_at                 │
│ updated_at                 │
└────────────────────────────┘
```

### 4.5 Payments Module

```
┌────────────────────────────┐
│     SubscriptionPlan       │
├────────────────────────────┤
│ id (UUID, PK)              │
│ name                       │
│ name_ar                    │
│ slug                       │
│ description                │
│ price (Decimal)            │
│ duration_days              │
│ features (JSON)            │
│ level_access (JSON)        │
│ is_active                  │
│ order                      │
│ created_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│          Order             │
├────────────────────────────┤
│ id (UUID, PK)              │
│ order_number (unique)      │
│ user_id (FK → User)        │
│ order_type (course/sub)    │
│ status (pending/paid/      │
│   failed/refunded)         │
│ subtotal (Decimal)         │
│ discount (Decimal)         │
│ tax (Decimal)              │
│ total (Decimal)            │
│ currency (TND/USD/EUR)     │
│ coupon_id (FK, nullable)   │
│ created_at                 │
│ updated_at                 │
└────────────┬───────────────┘
             │ 1
             │ *
┌────────────▼───────────────┐
│        OrderItem           │
├────────────────────────────┤
│ id (UUID, PK)              │
│ order_id (FK)              │
│ course_id (FK, nullable)   │
│ plan_id (FK, nullable)     │
│ price (Decimal)            │
│ quantity                   │
└────────────────────────────┘

┌────────────────────────────┐
│         Payment            │
├────────────────────────────┤
│ id (UUID, PK)              │
│ order_id (FK)              │
│ payment_method (stripe/    │
│   flouci/konnect/d17/      │
│   edinar/bank/onsite)      │
│ gateway_transaction_id     │
│ amount (Decimal)           │
│ currency                   │
│ status (pending/completed/ │
│   failed/refunded)         │
│ gateway_response (JSON)    │
│ paid_at (nullable)         │
│ created_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│      Subscription          │
├────────────────────────────┤
│ id (UUID, PK)              │
│ user_id (FK → User)        │
│ plan_id (FK)               │
│ order_id (FK)              │
│ status (active/expired/    │
│   cancelled)               │
│ starts_at                  │
│ expires_at                 │
│ auto_renew                 │
│ cancelled_at (nullable)    │
│ created_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│          Coupon            │
├────────────────────────────┤
│ id (UUID, PK)              │
│ code (unique)              │
│ discount_type (pct/fixed)  │
│ discount_value             │
│ min_purchase (nullable)    │
│ max_uses (nullable)        │
│ used_count                 │
│ max_uses_per_user          │
│ valid_from                 │
│ valid_until                │
│ applicable_courses (M2M)   │
│ applicable_plans (M2M)     │
│ is_active                  │
│ created_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│         Invoice            │
├────────────────────────────┤
│ id (UUID, PK)              │
│ invoice_number (unique)    │
│ order_id (FK)              │
│ user_id (FK → User)        │
│ pdf_file                   │
│ issued_at                  │
│ due_date                   │
│ status                     │
└────────────────────────────┘
```

### 4.6 Community Module

```
┌────────────────────────────┐
│      ForumThread           │
├────────────────────────────┤
│ id (UUID, PK)              │
│ course_id (FK, nullable)   │
│ lesson_id (FK, nullable)   │
│ author_id (FK → User)      │
│ title                      │
│ is_pinned                  │
│ is_locked                  │
│ reply_count                │
│ last_activity_at           │
│ created_at                 │
└────────────┬───────────────┘
             │ 1
             │ *
┌────────────▼───────────────┐
│       ForumPost            │
├────────────────────────────┤
│ id (UUID, PK)              │
│ thread_id (FK)             │
│ author_id (FK → User)      │
│ parent_id (FK self, null)  │
│ content                    │
│ is_instructor_answer       │
│ upvote_count               │
│ is_flagged                 │
│ created_at                 │
│ updated_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│         Review             │
├────────────────────────────┤
│ id (UUID, PK)              │
│ course_id (FK)             │
│ user_id (FK → User)        │
│ rating (1-5)               │
│ comment                    │
│ instructor_reply (nullable)│
│ is_approved                │
│ helpful_count              │
│ created_at                 │
│ updated_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│    DirectMessage           │
├────────────────────────────┤
│ id (UUID, PK)              │
│ conversation_id (FK)       │
│ sender_id (FK → User)      │
│ content                    │
│ attachment                 │
│ is_read                    │
│ read_at (nullable)         │
│ created_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│     Conversation           │
├────────────────────────────┤
│ id (UUID, PK)              │
│ participants (M2M → User)  │
│ last_message_at            │
│ created_at                 │
└────────────────────────────┘
```

### 4.7 Notifications & Live Modules

```
┌────────────────────────────┐
│      Notification          │
├────────────────────────────┤
│ id (UUID, PK)              │
│ user_id (FK → User)        │
│ type (enum)                │
│ title                      │
│ message                    │
│ data (JSON - action URL,   │
│   related object IDs)      │
│ is_read                    │
│ read_at (nullable)         │
│ created_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│  NotificationPreference    │
├────────────────────────────┤
│ id (UUID, PK)              │
│ user_id (FK → User, unique)│
│ email_course_updates       │
│ email_promotions           │
│ email_forum_replies        │
│ push_new_lessons           │
│ push_live_reminders        │
│ push_quiz_results          │
│ push_messages              │
└────────────────────────────┘

┌────────────────────────────┐
│       LiveSession          │
├────────────────────────────┤
│ id (UUID, PK)              │
│ course_id (FK)             │
│ instructor_id (FK → User)  │
│ title                      │
│ description                │
│ scheduled_at               │
│ duration_minutes           │
│ status (scheduled/live/    │
│   ended/cancelled)         │
│ recording_url (nullable)   │
│ max_participants           │
│ room_id (unique)           │
│ created_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│    LiveAttendance          │
├────────────────────────────┤
│ id (UUID, PK)              │
│ session_id (FK)            │
│ user_id (FK → User)        │
│ joined_at                  │
│ left_at (nullable)         │
│ duration_seconds           │
└────────────────────────────┘
```

### 4.8 CMS Module

```
┌────────────────────────────┐
│         Article            │
├────────────────────────────┤
│ id (UUID, PK)              │
│ title                      │
│ title_ar                   │
│ slug (unique)              │
│ content (Rich Text)        │
│ excerpt                    │
│ thumbnail                  │
│ author_id (FK → User)      │
│ category (enum)            │
│ tags (JSON)                │
│ status (draft/published)   │
│ is_featured                │
│ view_count                 │
│ published_at               │
│ created_at                 │
│ updated_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│        FAQ                 │
├────────────────────────────┤
│ id (UUID, PK)              │
│ question                   │
│ question_ar                │
│ answer                     │
│ answer_ar                  │
│ order                      │
│ is_active                  │
│ category                   │
└────────────────────────────┘

┌────────────────────────────┐
│     Testimonial            │
├────────────────────────────┤
│ id (UUID, PK)              │
│ student_name               │
│ student_avatar             │
│ content                    │
│ video_url (nullable)       │
│ rating                     │
│ is_featured                │
│ order                      │
│ is_active                  │
└────────────────────────────┘
```

### 4.9 Certificates Module

```
┌────────────────────────────┐
│   CertificateTemplate      │
├────────────────────────────┤
│ id (UUID, PK)              │
│ name                       │
│ background_image           │
│ html_template              │
│ is_default                 │
│ created_at                 │
└────────────────────────────┘

┌────────────────────────────┐
│   IssuedCertificate        │
├────────────────────────────┤
│ id (UUID, PK)              │
│ certificate_number (unique)│
│ student_id (FK → User)     │
│ course_id (FK)             │
│ template_id (FK)           │
│ pdf_file                   │
│ verification_code (unique) │
│ issued_at                  │
│ expires_at (nullable)      │
└────────────────────────────┘
```

---

## 5. API STRUCTURE

### Base URL: `/api/v1/`

### 5.1 Authentication Endpoints
```
POST   /api/v1/auth/register/
POST   /api/v1/auth/login/
POST   /api/v1/auth/logout/
POST   /api/v1/auth/token/refresh/
POST   /api/v1/auth/verify-email/
POST   /api/v1/auth/resend-verification/
POST   /api/v1/auth/password/reset/
POST   /api/v1/auth/password/reset/confirm/
POST   /api/v1/auth/password/change/
POST   /api/v1/auth/social/google/
POST   /api/v1/auth/social/facebook/
```

### 5.2 User Endpoints
```
GET    /api/v1/users/me/
PATCH  /api/v1/users/me/
GET    /api/v1/users/me/profile/
PATCH  /api/v1/users/me/profile/
GET    /api/v1/users/me/dashboard/
GET    /api/v1/users/me/enrolled-courses/
GET    /api/v1/users/me/wishlist/
POST   /api/v1/users/me/wishlist/
DELETE /api/v1/users/me/wishlist/{course_id}/
GET    /api/v1/instructors/
GET    /api/v1/instructors/{id}/
GET    /api/v1/instructors/{id}/courses/
```

### 5.3 Course Endpoints
```
GET    /api/v1/courses/
GET    /api/v1/courses/featured/
GET    /api/v1/courses/popular/
GET    /api/v1/courses/{slug}/
GET    /api/v1/courses/{slug}/chapters/
GET    /api/v1/courses/{slug}/reviews/
POST   /api/v1/courses/{slug}/reviews/
POST   /api/v1/courses/{slug}/enroll/
GET    /api/v1/categories/
GET    /api/v1/levels/
GET    /api/v1/sections/

# Instructor course management
POST   /api/v1/instructor/courses/
GET    /api/v1/instructor/courses/
PUT    /api/v1/instructor/courses/{id}/
DELETE /api/v1/instructor/courses/{id}/
POST   /api/v1/instructor/courses/{id}/chapters/
PUT    /api/v1/instructor/courses/{id}/chapters/{id}/
POST   /api/v1/instructor/courses/{id}/chapters/{id}/lessons/
PUT    /api/v1/instructor/lessons/{id}/
DELETE /api/v1/instructor/lessons/{id}/
POST   /api/v1/instructor/lessons/{id}/resources/
```

### 5.4 Content & Learning Endpoints
```
GET    /api/v1/lessons/{id}/
GET    /api/v1/lessons/{id}/video-url/     # Signed, expiring URL
POST   /api/v1/lessons/{id}/progress/
GET    /api/v1/lessons/{id}/notes/
POST   /api/v1/lessons/{id}/notes/
PUT    /api/v1/notes/{id}/
DELETE /api/v1/notes/{id}/
POST   /api/v1/lessons/{id}/bookmark/
DELETE /api/v1/lessons/{id}/bookmark/
GET    /api/v1/bookmarks/
```

### 5.5 Assessment Endpoints
```
GET    /api/v1/quizzes/{id}/
POST   /api/v1/quizzes/{id}/start/
POST   /api/v1/quizzes/{id}/submit/
GET    /api/v1/quizzes/{id}/attempts/
GET    /api/v1/quiz-attempts/{id}/

# Instructor quiz management
POST   /api/v1/instructor/quizzes/
PUT    /api/v1/instructor/quizzes/{id}/
POST   /api/v1/instructor/quizzes/{id}/questions/
PUT    /api/v1/instructor/questions/{id}/

# Assignments
GET    /api/v1/assignments/{id}/
POST   /api/v1/assignments/{id}/submit/
GET    /api/v1/assignments/{id}/submissions/
PUT    /api/v1/instructor/submissions/{id}/grade/
```

### 5.6 Payment Endpoints
```
GET    /api/v1/plans/
POST   /api/v1/orders/
GET    /api/v1/orders/
GET    /api/v1/orders/{id}/
POST   /api/v1/orders/{id}/pay/
POST   /api/v1/orders/{id}/apply-coupon/
GET    /api/v1/subscriptions/me/
POST   /api/v1/subscriptions/cancel/
GET    /api/v1/invoices/
GET    /api/v1/invoices/{id}/download/

# Webhooks (server-to-server)
POST   /api/v1/webhooks/stripe/
POST   /api/v1/webhooks/flouci/
POST   /api/v1/webhooks/konnect/
```

### 5.7 Community Endpoints
```
GET    /api/v1/forum/threads/
POST   /api/v1/forum/threads/
GET    /api/v1/forum/threads/{id}/
GET    /api/v1/forum/threads/{id}/posts/
POST   /api/v1/forum/threads/{id}/posts/
PUT    /api/v1/forum/posts/{id}/
POST   /api/v1/forum/posts/{id}/upvote/
POST   /api/v1/forum/posts/{id}/flag/

GET    /api/v1/conversations/
POST   /api/v1/conversations/
GET    /api/v1/conversations/{id}/messages/
POST   /api/v1/conversations/{id}/messages/
```

### 5.8 Notification Endpoints
```
GET    /api/v1/notifications/
POST   /api/v1/notifications/mark-read/
POST   /api/v1/notifications/mark-all-read/
GET    /api/v1/notifications/preferences/
PUT    /api/v1/notifications/preferences/
```

### 5.9 Live Session Endpoints
```
GET    /api/v1/live-sessions/
GET    /api/v1/live-sessions/upcoming/
GET    /api/v1/live-sessions/{id}/
POST   /api/v1/live-sessions/{id}/join/

# Instructor
POST   /api/v1/instructor/live-sessions/
PUT    /api/v1/instructor/live-sessions/{id}/
POST   /api/v1/instructor/live-sessions/{id}/start/
POST   /api/v1/instructor/live-sessions/{id}/end/
```

### 5.10 CMS Endpoints
```
GET    /api/v1/articles/
GET    /api/v1/articles/{slug}/
GET    /api/v1/faqs/
GET    /api/v1/testimonials/
GET    /api/v1/pages/{slug}/
```

### 5.11 Search Endpoint
```
GET    /api/v1/search/?q=&type=&level=&category=&price_min=&price_max=
```

### 5.12 Analytics (Admin)
```
GET    /api/v1/admin/analytics/dashboard/
GET    /api/v1/admin/analytics/revenue/
GET    /api/v1/admin/analytics/users/
GET    /api/v1/admin/analytics/courses/
GET    /api/v1/admin/analytics/engagement/
```

### 5.13 Certificate Endpoints
```
GET    /api/v1/certificates/
GET    /api/v1/certificates/{id}/download/
GET    /api/v1/certificates/verify/{code}/
```

---

## 6. CACHING STRATEGY

| Data | Cache Backend | TTL | Invalidation |
|---|---|---|---|
| Course listings | Redis | 5 min | On course update |
| Course detail | Redis | 10 min | On course update |
| User session | Redis | 24 hrs | On logout |
| Category/Level/Section lists | Redis | 1 hr | On admin change |
| Instructor profiles | Redis | 15 min | On profile update |
| Article listings | Redis | 10 min | On article publish |
| Search results | Redis | 2 min | TTL expiry |
| Analytics aggregates | Redis | 30 min | On scheduled job |
| Static assets | CDN | 30 days | Filename hash |
| Video segments | CDN | 7 days | New version URL |

---

## 7. BACKGROUND JOBS (CELERY)

| Task | Queue | Schedule |
|---|---|---|
| Send verification email | `email` | On demand |
| Send notification email | `email` | On demand |
| Process video upload | `media` | On demand |
| Generate certificate PDF | `media` | On demand |
| Generate invoice PDF | `media` | On demand |
| Aggregate analytics | `analytics` | Every 30 min |
| Update course stats | `analytics` | Every 15 min |
| Clean expired tokens | `maintenance` | Daily |
| Check subscription expiry | `billing` | Hourly |
| Send live session reminders | `notifications` | Every 5 min |
| Process payment webhook | `billing` | On demand |
| Update search index | `search` | Every 10 min |

---

## 8. WEBSOCKET CHANNELS

| Channel | Purpose |
|---|---|
| `notifications.{user_id}` | Real-time user notifications |
| `live.{session_id}` | Live session chat & events |
| `live.{session_id}.presenter` | Instructor controls |
| `messages.{conversation_id}` | Direct messaging |
| `course.{course_id}.activity` | Course activity feed |

---

## 9. MEDIA STORAGE STRATEGY

```
media/
├── avatars/{user_id}/          # User profile images
├── courses/{course_id}/
│   ├── thumbnail/              # Course thumbnails
│   ├── preview/                # Preview videos
│   └── lessons/{lesson_id}/
│       ├── video/              # Lesson videos (HLS segments)
│       │   ├── master.m3u8
│       │   ├── 720p/
│       │   └── 1080p/
│       └── resources/          # Downloadable files
├── certificates/               # Generated certificate PDFs
├── invoices/                   # Generated invoice PDFs
├── articles/                   # Article images
└── assignments/                # Student submissions
```

---

## 10. SECURITY ARCHITECTURE

### 10.1 Authentication Flow
```
Register → Email Verification → Login → JWT (Access 15min + Refresh 7days)
                                          ↓
                                   Token Refresh (auto)
                                          ↓
                                   Token Blacklist (on logout)
```

### 10.2 Permission Matrix

| Endpoint | Student | Parent | Instructor | Admin |
|---|---|---|---|---|
| View courses | Yes | Yes | Yes | Yes |
| Enroll | Yes | No | No | Yes |
| View child progress | No | Yes | No | Yes |
| Create course | No | No | Yes | Yes |
| Manage users | No | No | No | Yes |
| View analytics | Own | Child | Own courses | All |
| Payment | Yes | Yes | No | Yes |
| Moderate content | No | No | Own | All |

### 10.3 Rate Limiting
- Authentication endpoints: 5 req/min
- API general: 100 req/min
- Video streaming: 30 req/min
- Search: 30 req/min
- File upload: 10 req/min

---

## 11. ANGULAR FRONTEND STRUCTURE

```
frontend/
├── src/
│   ├── app/
│   │   ├── core/                      # Singleton services, guards, interceptors
│   │   │   ├── auth/
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.guard.ts
│   │   │   │   ├── auth.interceptor.ts
│   │   │   │   └── role.guard.ts
│   │   │   ├── services/
│   │   │   │   ├── api.service.ts
│   │   │   │   ├── notification.service.ts
│   │   │   │   ├── websocket.service.ts
│   │   │   │   └── storage.service.ts
│   │   │   └── interceptors/
│   │   │       ├── error.interceptor.ts
│   │   │       └── loading.interceptor.ts
│   │   │
│   │   ├── shared/                    # Shared components, pipes, directives
│   │   │   ├── components/
│   │   │   │   ├── header/
│   │   │   │   ├── footer/
│   │   │   │   ├── sidebar/
│   │   │   │   ├── course-card/
│   │   │   │   ├── video-player/
│   │   │   │   ├── quiz-component/
│   │   │   │   ├── rating-stars/
│   │   │   │   ├── pagination/
│   │   │   │   ├── search-bar/
│   │   │   │   ├── notification-bell/
│   │   │   │   ├── loading-spinner/
│   │   │   │   └── breadcrumb/
│   │   │   ├── pipes/
│   │   │   │   ├── time-ago.pipe.ts
│   │   │   │   ├── duration.pipe.ts
│   │   │   │   ├── truncate.pipe.ts
│   │   │   │   └── safe-html.pipe.ts
│   │   │   └── directives/
│   │   │       ├── rtl.directive.ts
│   │   │       └── lazy-load.directive.ts
│   │   │
│   │   ├── features/                  # Feature modules (lazy-loaded)
│   │   │   ├── landing/
│   │   │   │   ├── home/
│   │   │   │   ├── about/
│   │   │   │   ├── contact/
│   │   │   │   └── faq/
│   │   │   │
│   │   │   ├── auth/
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   ├── forgot-password/
│   │   │   │   ├── reset-password/
│   │   │   │   └── verify-email/
│   │   │   │
│   │   │   ├── courses/
│   │   │   │   ├── course-list/
│   │   │   │   ├── course-detail/
│   │   │   │   ├── course-player/
│   │   │   │   └── course-search/
│   │   │   │
│   │   │   ├── student/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── my-courses/
│   │   │   │   ├── progress/
│   │   │   │   ├── certificates/
│   │   │   │   ├── bookmarks/
│   │   │   │   ├── notes/
│   │   │   │   └── settings/
│   │   │   │
│   │   │   ├── instructor/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── course-builder/
│   │   │   │   ├── quiz-builder/
│   │   │   │   ├── students/
│   │   │   │   ├── analytics/
│   │   │   │   ├── live-sessions/
│   │   │   │   └── revenue/
│   │   │   │
│   │   │   ├── admin/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── users/
│   │   │   │   ├── courses/
│   │   │   │   ├── orders/
│   │   │   │   ├── analytics/
│   │   │   │   ├── coupons/
│   │   │   │   ├── content/
│   │   │   │   └── settings/
│   │   │   │
│   │   │   ├── community/
│   │   │   │   ├── forum/
│   │   │   │   └── messaging/
│   │   │   │
│   │   │   ├── blog/
│   │   │   │   ├── article-list/
│   │   │   │   └── article-detail/
│   │   │   │
│   │   │   ├── checkout/
│   │   │   │   ├── cart/
│   │   │   │   ├── payment/
│   │   │   │   └── success/
│   │   │   │
│   │   │   └── live/
│   │   │       ├── session-list/
│   │   │       └── session-room/
│   │   │
│   │   ├── store/                     # NgRx state management
│   │   │   ├── auth/
│   │   │   ├── courses/
│   │   │   ├── cart/
│   │   │   ├── notifications/
│   │   │   └── ui/
│   │   │
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   │
│   ├── assets/
│   │   ├── i18n/                      # Translation files
│   │   │   ├── ar.json
│   │   │   ├── fr.json
│   │   │   └── en.json
│   │   ├── images/
│   │   └── fonts/
│   │
│   ├── styles/
│   │   ├── _variables.scss
│   │   ├── _mixins.scss
│   │   ├── _rtl.scss
│   │   ├── _typography.scss
│   │   └── styles.scss
│   │
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   │
│   └── index.html
│
├── angular.json
├── package.json
├── tsconfig.json
└── tailwind.config.js
```

---

## 12. DEPLOYMENT ARCHITECTURE

```
┌──────────────────────────────────────────────────────┐
│                    Docker Compose                      │
│                                                       │
│  ┌─────────┐  ┌─────────┐  ┌──────────┐  ┌────────┐│
│  │  Nginx   │  │ Django  │  │ Daphne   │  │ Celery ││
│  │  :80/443 │→ │ :8000   │  │ :8001    │  │Workers ││
│  │          │  │(Gunicorn)│  │(WebSocket)│  │        ││
│  └────┬─────┘  └────┬─────┘  └────┬──────┘  └───┬────┘│
│       │             │             │              │     │
│  ┌────▼─────┐  ┌────▼──────┐  ┌──▼────┐  ┌─────▼───┐│
│  │ Angular  │  │PostgreSQL │  │ Redis │  │ Celery  ││
│  │ (Static) │  │  :5432    │  │ :6379 │  │  Beat   ││
│  └──────────┘  └───────────┘  └───────┘  └─────────┘│
│                                                       │
│  ┌───────────┐                                        │
│  │  MinIO    │  (S3-compatible object storage)        │
│  │  :9000    │                                        │
│  └───────────┘                                        │
└──────────────────────────────────────────────────────┘
```

---

*Architecture designed for 10K-50K concurrent users, horizontally scalable to 200K+.*
