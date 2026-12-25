import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.core.config import settings
from app.db.session import SessionLocal, engine
from main import app

# These tests empty tables, so refuse to run against anything but a test database
if not engine.url.database.endswith("_test"):
    raise RuntimeError(f"Refusing to run tests against database '{engine.url.database}'")


@pytest.fixture(autouse=True)
def empty_database():
    with engine.begin() as connection:
        connection.execute(text("TRUNCATE users"))


@pytest.fixture(autouse=True)
def registration_enabled(monkeypatch):
    # Off by default in the app. Tests of the sign-up flow need it on
    monkeypatch.setattr(settings, "REGISTRATION_ENABLED", True)


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def db():
    with SessionLocal() as session:
        yield session
