import io

import pytest
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

from app import cli
from app.core.config import Settings, settings
from app.core.dependencies import require_admin
from app.core.security import create_access_token
from app.models.user import User, UserRole

AUTH = "/api/v1/auth"
PASSWORD = "Admin-Password-1"
CREATE = ["create-admin", "--email", "admin@example.com", "--username", "Admin", "--full-name", "Admin"]

# No admin endpoints exist yet, so the guard is tested on a route of its own
guarded = FastAPI()


@guarded.get("/admin-only", dependencies=[Depends(require_admin)])
def admin_only():
    return {}


def create_admin(monkeypatch, password=PASSWORD, argv=CREATE):
    monkeypatch.setattr("sys.stdin", io.StringIO(password + "\n"))
    cli.main(argv)


def get_guarded(token=None):
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    return TestClient(guarded).get("/admin-only", headers=headers)


def test_command_creates_an_admin_who_can_sign_in(client, db, monkeypatch, capsys):
    create_admin(monkeypatch)

    user = db.query(User).one()
    assert (user.role, user.username) == (UserRole.admin, "admin")
    assert PASSWORD not in capsys.readouterr().out

    response = client.post(f"{AUTH}/login", json={"email": user.email, "password": PASSWORD})
    assert get_guarded(response.json()["access_token"]).status_code == 200


def test_command_refuses_a_duplicate_and_changes_nothing(db, monkeypatch):
    create_admin(monkeypatch)
    before = db.query(User).one().hashed_password

    with pytest.raises(SystemExit, match="already registered"):
        create_admin(monkeypatch, "Another-Password-2")

    db.expire_all()
    assert db.query(User).one().hashed_password == before


def test_command_rejects_a_weak_password_without_printing_it(db, monkeypatch):
    with pytest.raises(SystemExit) as error:
        create_admin(monkeypatch, "short7!")

    assert "password" in str(error.value)
    assert "short7!" not in str(error.value)
    assert db.query(User).count() == 0


def test_guard_rejects_everyone_but_admins(db):
    student = User(email="s@example.com", username="s", full_name="S", hashed_password="x")
    db.add(student)
    db.commit()

    assert get_guarded().status_code in (401, 403)  # no credentials
    assert get_guarded("not-a-token").status_code == 401
    assert get_guarded(create_access_token(student.id)).status_code == 403


def test_guard_applies_a_role_change_immediately(db, monkeypatch):
    create_admin(monkeypatch)
    user = db.query(User).one()
    token = create_access_token(user.id)

    user.role = UserRole.student
    db.commit()

    assert get_guarded(token).status_code == 403


def test_registration_is_off_by_default(monkeypatch):
    monkeypatch.delenv("REGISTRATION_ENABLED", raising=False)
    assert Settings(_env_file=None).REGISTRATION_ENABLED is False


def test_disabled_registration_creates_nothing(client, db, monkeypatch):
    monkeypatch.setattr(settings, "REGISTRATION_ENABLED", False)
    body = {"email": "a@example.com", "username": "abc", "full_name": "A", "password": PASSWORD}

    assert client.post(f"{AUTH}/register", json=body).status_code == 403
    assert db.query(User).count() == 0


def test_public_registration_cannot_choose_the_admin_role(client, db):
    body = {"email": "a@example.com", "username": "abc", "full_name": "A", "password": PASSWORD, "role": "admin"}

    assert client.post(f"{AUTH}/register", json=body).status_code == 201
    assert db.query(User).one().role == UserRole.student


@pytest.mark.parametrize("repeat,created", [(PASSWORD, 1), ("something-else-1", 0)])
def test_interactive_prompt_asks_for_the_password_twice(db, monkeypatch, repeat, created):
    answers = iter([PASSWORD, repeat])
    monkeypatch.setattr("sys.stdin.isatty", lambda: True)
    monkeypatch.setattr(cli, "getpass", lambda prompt: next(answers))

    if created:
        cli.main(CREATE)
    else:
        with pytest.raises(SystemExit, match="do not match"):
            cli.main(CREATE)

    assert db.query(User).count() == created
