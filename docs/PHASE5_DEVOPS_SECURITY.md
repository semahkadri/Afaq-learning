# Phase 5: DevOps, Security & Testing Strategy

---

## 1. DEPLOYMENT GUIDE

### 1.1 Prerequisites
- Docker & Docker Compose v2+
- Domain with SSL certificate
- Minimum server: 4 CPU, 8GB RAM, 100GB SSD

### 1.2 Quick Start (Development)
```bash
# Clone repository
git clone https://github.com/your-org/edutn.git
cd edutn

# Copy environment files
cp backend/.env.example backend/.env
# Edit .env with your values

# Start all services
docker compose up -d

# Run migrations
docker compose exec api python manage.py migrate

# Create superuser
docker compose exec api python manage.py createsuperuser

# Seed initial data (categories, levels, sections)
docker compose exec api python manage.py loaddata initial_data

# Frontend dev server
cd frontend
npm install
ng serve
```

### 1.3 Production Deployment
```bash
# Build production images
docker compose -f docker-compose.yml build

# Start services
docker compose -f docker-compose.yml up -d

# Run migrations
docker compose exec api python manage.py migrate --noinput

# Collect static files
docker compose exec api python manage.py collectstatic --noinput

# Create MinIO bucket
docker compose exec minio mc alias set local http://localhost:9000 minioadmin minioadmin
docker compose exec minio mc mb local/edutn-media
```

---

## 2. CI/CD PIPELINE (GitHub Actions)

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  backend-test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_DB: test_db
          POSTGRES_USER: test_user
          POSTGRES_PASSWORD: test_pass
        ports: ["5432:5432"]
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
      redis:
        image: redis:7
        ports: ["6379:6379"]

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - name: Install dependencies
        run: |
          cd backend
          pip install -r requirements/development.txt
      - name: Run linter
        run: cd backend && ruff check .
      - name: Run tests
        run: |
          cd backend
          pytest --cov=apps --cov-report=xml
        env:
          DATABASE_URL: postgres://test_user:test_pass@localhost:5432/test_db
          REDIS_URL: redis://localhost:6379/0
          DJANGO_SECRET_KEY: test-secret-key
          DJANGO_SETTINGS_MODULE: config.settings.test

  frontend-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
      - name: Install dependencies
        run: cd frontend && npm ci
      - name: Lint
        run: cd frontend && npm run lint
      - name: Build
        run: cd frontend && npm run build:prod

  deploy:
    needs: [backend-test, frontend-test]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to server
        run: |
          echo "Deploy step - configure with your hosting provider"
```

---

## 3. SECURITY CHECKLIST

### 3.1 Authentication & Authorization
- [x] JWT with short-lived access tokens (15 min)
- [x] Refresh token rotation with blacklisting
- [x] Email verification required
- [x] Password minimum 8 characters with complexity rules
- [x] Account lockout after failed attempts (via rate limiting)
- [x] RBAC with per-endpoint permission checks
- [x] CORS whitelist configured

### 3.2 Input Validation & Injection Prevention
- [x] Django ORM prevents SQL injection
- [x] DRF serializer validation on all inputs
- [x] File upload type and size validation
- [x] Content-Type validation on API requests
- [x] UUID primary keys (non-guessable)

### 3.3 Transport Security
- [x] HTTPS enforced (HSTS enabled in production)
- [x] Secure cookies in production
- [x] CSRF protection enabled
- [x] CSP headers configured

### 3.4 Rate Limiting
- [x] Auth endpoints: 5 req/min per IP
- [x] General API: 120 req/user/min
- [x] Anonymous: 60 req/min per IP
- [x] File upload: 10 req/min

### 3.5 Video Content Protection
- [x] Signed, expiring video URLs
- [x] Token-based access control
- [x] Domain restriction headers
- [x] DRM-ready architecture (Widevine/FairPlay integration path)

### 3.6 Data Protection
- [x] Password hashing (Django default: PBKDF2)
- [x] Sensitive data encrypted at rest (payment info)
- [x] PII handling compliant
- [x] Media stored in private S3 buckets
- [x] No secrets in code (environment variables)

---

## 4. TESTING STRATEGY

### 4.1 Unit Tests
- Model validation tests
- Serializer validation tests
- Utility function tests
- Coverage target: 80%+

### 4.2 Integration Tests
- API endpoint tests (authentication, CRUD operations)
- Payment flow tests (mock gateway responses)
- WebSocket connection tests
- File upload tests

### 4.3 API Tests
- Authentication flow (register → verify → login → refresh → logout)
- Course CRUD (instructor creates, admin approves, student enrolls)
- Payment flow (order → pay → enrollment)
- Quiz flow (start → answer → submit → grade)

### 4.4 Security Tests
- SQL injection attempts
- XSS payload injection
- CSRF token validation
- Rate limit enforcement
- Unauthorized access attempts
- JWT manipulation

### 4.5 Performance Tests
- API response time < 200ms (95th percentile)
- Page load time < 3s
- Video start time < 2s
- Database query count per request < 10 (N+1 prevention)
- Concurrent user simulation (k6/Locust)

---

## 5. MONITORING & OBSERVABILITY

### Production Monitoring Stack
- **Sentry**: Error tracking and performance monitoring
- **Prometheus + Grafana**: Metrics and dashboards
- **Django logging**: Structured JSON logs
- **Celery monitoring**: Flower dashboard

### Key Metrics to Monitor
- API response times (p50, p95, p99)
- Error rates (4xx, 5xx)
- Database connection pool utilization
- Redis memory usage
- Celery queue depth
- Active WebSocket connections
- Video streaming bandwidth
- Payment success/failure rates
