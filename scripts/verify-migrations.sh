#!/usr/bin/env bash
# Verifies migrations against a disposable PostgreSQL. Publishes no ports and
# does not touch the docker compose development database.
set -euo pipefail

cd "$(dirname "$0")/.."

ID="cs-migrate-test-$$"
IMAGE="$ID-image"

cleanup() {
  docker rm -f -v "$ID-db" >/dev/null 2>&1 || true
  docker network rm "$ID" >/dev/null 2>&1 || true
  docker image rm "$IMAGE" >/dev/null 2>&1 || true
}
trap cleanup EXIT

pass() { echo "PASS: $1"; }
fail() { echo "FAIL: $1" >&2; exit 1; }

docker build -q -t "$IMAGE" backend >/dev/null
docker network create "$ID" >/dev/null
# tmpfs keeps the data in memory, so no volume is created or left behind
docker run -d --name "$ID-db" --network "$ID" --tmpfs /var/lib/postgresql/data \
  -e POSTGRES_PASSWORD=test postgres:16-alpine >/dev/null
# -h forces TCP, which is not open until first-time initialisation has finished
for _ in $(seq 60); do
  docker exec "$ID-db" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1 && break
  sleep 1
done
docker exec "$ID-db" pg_isready -h 127.0.0.1 -U postgres >/dev/null || { echo "database did not start" >&2; exit 1; }

sql() { docker exec "$ID-db" psql -U postgres -d "$1" -v ON_ERROR_STOP=1 -tAc "$2"; }

app() {
  local db="$1"; shift
  docker run --rm --network "$ID" \
    -e DATABASE_URL="postgresql+psycopg://postgres:test@$ID-db:5432/$db" \
    -e SECRET_KEY="migration-test-only-secret-0123456789" \
    "$IMAGE" "$@"
}

has_users() { sql "$1" "select to_regclass('public.users') is not null"; }
schema() { docker exec "$ID-db" pg_dump -U postgres --schema-only -T alembic_version "$1" | grep -vE '^\\(un)?restrict'; }

# Passes only if the command fails AND fails for the expected reason
expect_failure() {
  local reason="$1" output; shift
  if output="$("$@" 2>&1)"; then fail "expected failure: $reason"; fi
  grep -q "$reason" <<<"$output" || fail "failed for another reason: $output"
}

has_enum() { sql "$1" "select exists(select 1 from pg_type where typname = 'userrole')"; }

echo "== Fresh database"
sql postgres "create database fresh" >/dev/null
# Run the app's startup and shutdown, which is where create_all() used to run
startup="$(app fresh timeout --preserve-status 8 uvicorn main:app 2>&1 || true)"
grep -q "Application startup complete" <<<"$startup" || fail "app did not start: $startup"
[ "$(has_users fresh)" = f ] && pass "app startup creates no tables" || fail "app created tables"
app fresh alembic upgrade head
[ "$(has_users fresh)" = t ] && pass "upgrade creates users" || fail "users missing"
app fresh alembic check && pass "schema matches models" || fail "schema drift"

echo "== Downgrade and upgrade again"
app fresh alembic downgrade base
[ "$(has_users fresh)" = f ] && pass "downgrade drops users" || fail "users still present"
[ "$(has_enum fresh)" = f ] && pass "downgrade drops userrole type" || fail "userrole left behind"
app fresh alembic upgrade head
app fresh alembic check && pass "upgrade works after downgrade" || fail "schema drift"

echo "== Existing database created by create_all()"
sql postgres "create database legacy" >/dev/null
app legacy python -c "
from app.db.session import Base, engine
from app.models import user
Base.metadata.create_all(bind=engine)
"
sql legacy "insert into users values ('1','a@example.com','a','A','x','student',true,false,now(),now())" >/dev/null
before="$(sql legacy 'select * from users')"

expect_failure 'type "userrole" already exists' app legacy alembic upgrade head
pass "upgrade refuses an unstamped database"
[ "$(sql legacy 'select * from users')" = "$before" ] && pass "refused upgrade kept data" || fail "data changed"

sql postgres "create database reference" >/dev/null
app reference alembic upgrade 0001 >/dev/null 2>&1
diff <(schema legacy) <(schema reference) && pass "create_all schema is identical to 0001" || fail "schema differs"

app legacy alembic stamp 0001
app legacy alembic check && pass "stamped schema matches models" || fail "schema drift"
app legacy alembic upgrade head
[ "$(sql legacy 'select * from users')" = "$before" ] && pass "data intact after stamp and upgrade" || fail "data changed"

echo "== Downgrade protection"
expect_failure "Downgrade refused" app legacy alembic downgrade base
[ "$(sql legacy 'select * from users')" = "$before" ] && pass "downgrade with rows is refused" || fail "data changed"
sql postgres "create database disposable template legacy" >/dev/null
app disposable alembic -x allow-data-loss=true downgrade base
[ "$(has_users disposable)" = f ] && pass "explicit override allows the downgrade" || fail "override ignored"

echo "== Existing database with a different schema"
sql legacy "alter table users drop column is_verified" >/dev/null
expect_failure "New upgrade operations detected" app legacy alembic check
pass "check detects a missing column"
sql reference "alter table users drop constraint users_pkey" >/dev/null
sql postgres "create database pristine" >/dev/null
app pristine alembic upgrade 0001 >/dev/null 2>&1
if diff <(schema reference) <(schema pristine) >/dev/null; then fail "comparison missed a dropped primary key"; fi
pass "schema comparison detects what check cannot"

echo "All migration checks passed."
