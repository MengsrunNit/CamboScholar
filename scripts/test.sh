#!/usr/bin/env bash
# Runs the integration tests against a disposable PostgreSQL. Publishes no ports
# and does not touch the docker compose development database.
set -euo pipefail

cd "$(dirname "$0")/.."

ID="cs-test-$$"
IMAGE="$ID-image"

cleanup() {
  docker rm -f -v "$ID-db" >/dev/null 2>&1 || true
  docker network rm "$ID" >/dev/null 2>&1 || true
  docker image rm "$IMAGE" "$IMAGE-base" >/dev/null 2>&1 || true
}
trap cleanup EXIT

docker build -q -t "$IMAGE-base" backend >/dev/null
printf 'FROM %s\nUSER root\nRUN pip install -q --no-cache-dir -r requirement-dev.txt\nUSER appuser\n' "$IMAGE-base" |
  docker build -q -t "$IMAGE" -f - backend >/dev/null

docker network create "$ID" >/dev/null
docker run -d --name "$ID-db" --network "$ID" --tmpfs /var/lib/postgresql/data \
  -e POSTGRES_PASSWORD=test -e POSTGRES_DB=camboscholar_test postgres:16-alpine >/dev/null
for _ in $(seq 60); do
  docker exec "$ID-db" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1 && break
  sleep 1
done

docker run --rm --network "$ID" \
  -e DATABASE_URL="postgresql+psycopg://postgres:test@$ID-db:5432/camboscholar_test" \
  -e SECRET_KEY="integration-test-only-secret-0123456789" \
  "$IMAGE" sh -c 'alembic upgrade head && python -m pytest -q -p no:cacheprovider tests'
