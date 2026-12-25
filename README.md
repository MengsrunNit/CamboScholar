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
uvicorn main:app --reload
```
