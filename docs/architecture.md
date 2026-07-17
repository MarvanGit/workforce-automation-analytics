# Architecture

## System Boundary

Google Sheets is an external availability input. PostgreSQL is the validated operational source of truth. The scheduler never reads a sheet directly; it only consumes normalized availability, absence, and demand records from the database.

```mermaid
flowchart LR
    Sheets["Google Sheets"] --> SheetsAPI["Google Sheets API"]
    SheetsAPI --> Preview["Import preview and validation"]
    Preview --> DB[(PostgreSQL)]

    Browser["Browser"] --> Web["Angular on Nginx"]
    Web --> API["FastAPI REST API"]
    API --> DB
    API --> Analysis["Availability analytics"]
    API --> Scheduler["Deterministic scheduler"]
    Scheduler --> DB

    Worker["Celery worker"] --> Redis[(Redis)]
```

## Runtime Services

- `migrate`: one-shot Alembic migration job; API and worker wait for it to succeed.
- `backend`: FastAPI HTTP service and synchronous scheduling workflows.
- `frontend`: production Angular bundle served by Nginx; `/api` is proxied to the backend.
- `postgres`: operational data store.
- `redis`: Celery broker and result backend.
- `worker`: background-task foundation with a health task.

## Backend Boundaries

- `api`: HTTP routing, validation errors, and response contracts.
- `schemas`: Pydantic request and response models.
- `services`: imports, queries, analytics, scheduling, and persistence use cases.
- `integrations`: external clients such as Google Sheets.
- `workers`: Celery configuration and tasks.
- `db`: SQLAlchemy models, sessions, and Alembic migrations.

## Scheduling Rules

The current scheduler is deterministic and explainable. It:

- requires availability to cover the full shift, including overnight windows;
- excludes employees with an overlapping absence;
- prevents more than one assignment per employee per day;
- chooses the least-assigned eligible employee first to spread work across the week;
- emits explicit understaffing warnings when demand cannot be filled.

Schedule preview is side-effect free. Saving a run persists a snapshot of the generated assignments.

## Primary Domains

- Employees
- Availability records
- Absences
- Shift templates
- Shift demand
- Scheduling runs
- Scheduled shifts

## Security Boundary

Compose ports bind to localhost. Secrets are supplied through environment variables and the Google credential is mounted read-only. Public deployment requires TLS and authentication at an upstream proxy or in the application.
