import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.db.session import SessionLocal, engine
from main import app

# These tests empty tables, so refuse to run against anything but a test database
if not engine.url.database.endswith("_test"):
    raise RuntimeError(f"Refusing to run tests against database '{engine.url.database}'")


@pytest.fixture(autouse=True)
def empty_database():
    with engine.begin() as connection:
        connection.execute(text("TRUNCATE users"))


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def db():
    with SessionLocal() as session:
        yield session
