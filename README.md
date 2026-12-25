# CamboScholar

A free library of educational resources for Cambodian students. See the [MVP plan](docs/MVP_PLAN.md).

The project is at an early stage: the API currently covers user accounts and authentication only.

## Run locally

Requires Docker with Compose.

```bash
docker compose up --build
```

| What | Where |
|---|---|
| Web app | http://localhost:3000/ |
| Health check | http://localhost:8000/ |
| API docs | http://localhost:8000/docs |
| PostgreSQL | `localhost:5433`, database `camboscholar`, user `postgres`, password `password` |

Code changes under `backend/` and `frontend/src/` reload automatically. Rebuild after changing dependencies or configuration files.

Stop with `docker compose down`. Add `-v` to also delete the database.

## Admin accounts

Create an administrator from the command line. You are asked for the password (8 to 128 characters).

```bash
docker compose run --rm backend python -m app.cli create-admin \
  --email you@example.com --username yourname --full-name "Your Name"
```

Without Docker, run the `python -m app.cli ...` part from `backend/`.

The command creates a new account only; it does not change an existing one.

Sign in at http://localhost:3000/en/admin. The session lasts 30 minutes. Outside Docker Compose, set `API_URL` for the web server (default `http://localhost:8000`).

Public registration is off, so `POST /api/v1/auth/register` returns 403. Set `REGISTRATION_ENABLED=true` to turn it on.

## Run the API without Docker

Requires Python 3.12. The database still runs in Docker.

```bash
docker compose up -d db
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirement.txt
cp .env.example .env
# set SECRET_KEY in .env, for example with: openssl rand -hex 32
alembic upgrade head
uvicorn main:app --reload
```

## Frontend

The web app is in `frontend/` (Next.js, TypeScript, Tailwind CSS). To work on it without Docker you need Node 24; see `frontend/.nvmrc`.

```bash
cd frontend
npm ci
npm run dev
```

The interface is in English (`/en`) and Khmer (`/km`). Text lives in `frontend/src/i18n/en.ts` and `km.ts`; a key missing from either fails the type check. The Khmer text is a draft awaiting review. The component styleguide is at `/en/styleguide` in development.

Checks, which CI also runs on each pull request that changes the frontend:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e   # browser tests; needs the build, and once: npx playwright install chromium
```

## Backend tests

```bash
./scripts/test.sh
```

Runs the integration tests against a disposable PostgreSQL. It does not touch your development database. Run `./scripts/verify-migrations.sh` as well after changing a migration.

Lint with `ruff check backend` (install the version in `backend/requirement-dev.txt`). CI runs the lint, these tests and the migration checks on each pull request that changes the backend or `scripts/`.

## Configuration

`SECRET_KEY` signs login tokens. The app and the migrations refuse to run unless it is at least 32 bytes and not a value published in this repository. Generate one per environment with `openssl rand -hex 32`. The value in `docker-compose.yml` is for local development only.

## Database migrations

Alembic manages the schema. The app no longer creates tables at startup. `docker compose up` applies pending migrations before the API starts.

| Task | Command |
|---|---|
| Apply all migrations | `docker compose run --rm migrate` |
| Show the database's revision | `docker compose run --rm migrate alembic current` |
| Show history | `docker compose run --rm migrate alembic history` |
| Check models match the database | `docker compose run --rm migrate alembic check` |
| Create a migration from model changes | `docker compose run --rm migrate alembic revision --autogenerate -m "describe change"` |
| Undo the last migration | `docker compose run --rm migrate alembic downgrade -1` |
| Test migrations on a throwaway database | `./scripts/verify-migrations.sh` |

Without Docker, run the `alembic ...` part from `backend/`.

Review every generated migration before committing it. Autogenerate reads a renamed column as a drop plus an add, which loses data.

**Downgrades can delete data.** Downgrading `0001` drops the `users` table, so it is refused while the table has rows. To do it anyway, back up first, then run `alembic -x allow-data-loss=true downgrade base`.

### Existing database created before Alembic

It already has a `users` table but no revision record, so `upgrade` stops with `type "userrole" already exists` and changes nothing. Adopt it once. Stop the API first (`docker compose stop backend`).

**1. Back up**

```bash
docker compose up -d --wait db
docker compose exec -T db pg_dump -U postgres -Fc camboscholar > backup-$(date +%Y%m%d-%H%M%S).dump
```

**2. Compare the schema with revision `0001`**

This builds a scratch database from the migration and compares the two. No output from `diff` means they match.

```bash
docker compose exec -T db createdb -U postgres schema_ref
docker compose run --rm -e DATABASE_URL=postgresql+psycopg://postgres:password@db:5432/schema_ref migrate alembic upgrade 0001

schema() { docker compose exec -T db pg_dump -U postgres --schema-only -T alembic_version "$1" | grep -vE '^\\(un)?restrict'; }
diff <(schema camboscholar) <(schema schema_ref)

docker compose exec -T db dropdb -U postgres schema_ref
```

If there are differences, stop and resolve them. Do not rely on `alembic check` for this: it does not compare primary keys, enum values, check constraints or server defaults.

**3. Record the revision and start**

```bash
docker compose run --rm migrate alembic stamp 0001   # changes no tables or rows
docker compose up
```

**Restore a backup** (replaces the whole database; use your file's name):

```bash
docker compose stop backend
docker compose up -d --wait db
docker compose exec -T db dropdb -U postgres camboscholar
docker compose exec -T db createdb -U postgres camboscholar
docker compose exec -T db pg_restore -U postgres -d camboscholar --exit-on-error < backup-YYYYmmdd-HHMMSS.dump
```

Then run `docker compose up`. A backup taken before adoption has no revision record, so repeat steps 2 and 3 first.

This applies to PostgreSQL. Alembic does not move data from a MySQL database used with the old configuration; that needs a separate copy.
