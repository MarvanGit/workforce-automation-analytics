# Infrastructure

Local service orchestration for the workforce analytics platform.

## Services

- `backend`: FastAPI API on port `8000`
- `migrate`: one-shot Alembic migration job that must complete before the API starts
- `postgres`: PostgreSQL on port `5432`
- `redis`: Redis on port `6379`
- `worker`: Celery worker using Redis as broker/result backend
- `frontend`: Angular dashboard on port `4200`

## Commands

Create your local environment file and fill in the blank local database values:

```powershell
Copy-Item .env.example .env
```

Start the stack:

```powershell
docker compose --env-file .env -f infra/docker-compose.yml up --build
```

Start in the background:

```powershell
docker compose --env-file .env -f infra/docker-compose.yml up --build -d
```

Stop the stack:

```powershell
docker compose --env-file .env -f infra/docker-compose.yml down
```

Check the backend:

```powershell
Invoke-RestMethod http://localhost:8000/api/v1/health
```

Check the worker ping task:

```powershell
docker compose --env-file .env -f infra/docker-compose.yml exec backend python -c "from app.workers.tasks.health import ping; print(ping.delay().get(timeout=10))"
```

Open the frontend:

```text
http://localhost:4200
```

The frontend image is an Angular production build served by Nginx. All published ports bind to `127.0.0.1`; add TLS and authentication before exposing the stack outside a trusted machine.
