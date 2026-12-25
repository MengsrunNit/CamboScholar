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
| Health check | http://localhost:8000/ |
| API docs | http://localhost:8000/docs |
| PostgreSQL | `localhost:5433`, database `camboscholar`, user `postgres`, password `password` |

Code changes under `backend/` reload automatically. Rebuild after changing `backend/requirement.txt`.

Stop with `docker compose down`. Add `-v` to also delete the database.

## Run the API without Docker

Requires Python 3.12. The database still runs in Docker.

```bash
docker compose up -d db
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirement.txt
cp .env.example .env
alembic upgrade head
uvicorn main:app --reload
```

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

**Downgrades can delete data.** Downgrading `0001` drops the `users` table. Back up first.

### Existing database created before Alembic

It already has a `users` table but no revision record, so `upgrade` stops with `relation "users" already exists` and changes nothing. Mark it as being at the first revision, once:

```bash
# 1. Back up
docker compose up -d --wait db
docker compose exec -T db pg_dump -U postgres camboscholar > backup.sql

# 2. Record the revision (changes no tables or rows)
docker compose run --rm migrate alembic stamp 0001

# 3. Confirm the schema matches the models
docker compose run --rm migrate alembic check

# 4. Start as usual
docker compose up
```

If step 3 reports differences, run `alembic stamp base` to remove the record, then resolve the differences before trying again. Once later migrations exist, `check` reports the database is not up to date: run `alembic upgrade head` before checking.

This applies to PostgreSQL. Alembic does not move data from a MySQL database used with the old configuration; that needs a separate copy.
