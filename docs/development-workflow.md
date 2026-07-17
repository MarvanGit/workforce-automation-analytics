# Development Workflow

## Branches

Keep `main` releasable and use short-lived branches named for the change type:

- `feature/<scope>` for user-facing capabilities
- `fix/<scope>` for defects
- `refactor/<scope>` for behavior-preserving restructuring
- `docs/<scope>` for documentation-only work
- `chore/<scope>` for tooling and maintenance

Prefer focused commits that describe one coherent outcome. Run the checks for the touched area before committing, then run the complete suite before pushing.

## Local Checks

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

Infrastructure:

```powershell
docker compose --env-file .env -f infra/docker-compose.yml config --quiet
```

## Google Sheets Smoke Test

Keep the credential file outside Git and point `.env` to its host path:

```env
GOOGLE_APPLICATION_CREDENTIALS=D:/secure/path/google-credentials.json
```

Start the integration-enabled stack:

```powershell
docker compose --env-file .env -f infra/docker-compose.yml -f infra/docker-compose.google-sheets.yml up -d --build
```

The `migrate` service applies migrations automatically. Preview the sheet in the Imports page or call the preview endpoint before importing. The complete API workflow is covered by [scheduling-workflow-smoke-test.md](scheduling-workflow-smoke-test.md).
