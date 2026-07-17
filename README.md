# Workforce Automation Analytics

Full-stack workforce planning application for importing weekly employee availability, measuring coverage, defining shift demand, and generating balanced retail schedules.

## What Is Implemented

- Google Sheets availability preview, validation, and idempotent import
- Employee, availability, absence, shift-template, and shift-demand APIs
- Monday-to-Saturday availability summaries and coverage analytics
- Schedule previews that respect availability windows, overnight shifts, absences, and one-shift-per-day assignment rules
- Fair weekly assignment ordering and persisted schedule runs
- Angular workflows for imports, availability, demand setup, scheduling, saved runs, and analytics
- PostgreSQL migrations, Redis/Celery worker foundation, and a containerized production frontend
- Backend unit/API tests, frontend browser tests, builds, linting, and Compose validation in CI

## Architecture

```mermaid
flowchart LR
    Sheets["Google Sheets"] --> Import["Preview and validation"]
    Import --> DB[(PostgreSQL)]
    UI["Angular dashboard"] --> Nginx["Nginx"]
    Nginx --> API["FastAPI API"]
    API --> DB
    API --> Scheduler["Constraint-aware scheduler"]
    Scheduler --> DB
    Worker["Celery worker"] --> Redis[(Redis)]
```

Google Sheets is an input surface. PostgreSQL is the validated source of truth used by the API, analytics, and scheduler. See [docs/architecture.md](docs/architecture.md) and [docs/database-design.md](docs/database-design.md) for details.

## Tech Stack

| Area | Technology |
| --- | --- |
| Backend | Python 3.12, FastAPI, Pydantic, SQLAlchemy, Alembic |
| Database and jobs | PostgreSQL 16, Redis 7, Celery |
| Frontend | Angular 20, TypeScript, Nginx |
| Integration | Google Sheets API with service-account credentials |
| Testing | pytest, Ruff, Jasmine/Karma, Angular production build |
| Delivery | Docker Compose and GitHub Actions |

## Quick Start

Requirements: Docker Desktop with Compose.

1. Create the local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Set non-empty local database credentials in `.env`:

   ```env
   POSTGRES_DB=workforce_analytics
   POSTGRES_USER=local_workforce_user
   POSTGRES_PASSWORD=choose-a-local-password
   ```

3. Start the stack:

   ```powershell
   docker compose --env-file .env -f infra/docker-compose.yml up --build -d
   ```

The one-shot `migrate` service applies database migrations before the API and worker start.

Open:

- Dashboard: http://localhost:4200
- API documentation: http://localhost:8000/docs
- API health: http://localhost:8000/api/v1/health

Stop the stack with:

```powershell
docker compose --env-file .env -f infra/docker-compose.yml down
```

## Google Sheets Setup

The sheet must use these columns:

```text
employee_code | employee_name | monday | tuesday | wednesday | thursday | friday | saturday
```

Availability cells accept `HH:MM - HH:MM`, AM/PM values such as `9AM-5PM`, overnight windows such as `18:00-02:00`, or `N/A`/`Off`.

Set the integration values in `.env` and keep the credential file outside the repository:

```env
GOOGLE_SHEETS_SPREADSHEET_ID=your-sheet-id
GOOGLE_SHEETS_AVAILABILITY_RANGE=Availability!A:H
GOOGLE_APPLICATION_CREDENTIALS=D:/secure/path/google-credentials.json
```

Start with the credential-mount override:

```powershell
docker compose --env-file .env -f infra/docker-compose.yml -f infra/docker-compose.google-sheets.yml up --build -d
```

Use the Imports page to preview validation results before enabling the import action. More detail is in [docs/google-sheets-import.md](docs/google-sheets-import.md).

## Quality Checks

Backend:

```powershell
Push-Location apps/backend
uv sync --frozen --group dev
uv run --frozen --group dev ruff check app tests
uv run --frozen --group dev pytest
Pop-Location
```

Frontend:

```powershell
Push-Location apps/frontend
npm ci
npm run build
npm test
Pop-Location
```

Compose configuration:

```powershell
docker compose --env-file .env -f infra/docker-compose.yml config --quiet
```

The end-to-end API smoke test is documented in [docs/scheduling-workflow-smoke-test.md](docs/scheduling-workflow-smoke-test.md).

## Repository Layout

```text
apps/backend/   FastAPI application, services, models, migrations, and tests
apps/frontend/  Angular application, browser tests, and Nginx image
infra/          Compose definitions and infrastructure notes
docs/           Architecture, database, import, and smoke-test guides
scripts/        Repeatable API smoke tests
```

## Deployment Boundary

The supplied Compose stack is intentionally bound to `127.0.0.1` and is ready for local or trusted-network operation. Before exposing it publicly, place it behind TLS and an identity-aware proxy or add application authentication and authorization. Google credentials, `.env`, and local private-learning files are ignored by Git.
