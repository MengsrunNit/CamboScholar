from datetime import datetime, timedelta, timezone

import jwt
import pytest
from pydantic import ValidationError

from app.core.config import Settings, settings
from app.core.security import create_access_token
from app.models.user import User
from app.services import auth_service

AUTH = "/api/v1/auth"
USER = {
    "email": "student@example.com",
    "username": "student",
    "full_name": "Test Student",
    "password": "Password-123",
}

# Produced by the previous stack (passlib 1.7.4 with bcrypt 4.0.1)
LEGACY_HASHES = {
    "Legacy-Password-1": "$2b$12$4mywgUeo8IZDU5WzRo/TPuh6EiaTrfmK.7o/Ax/mHCn7BJYeFyble",
    "L" * 100: "$2b$12$C1JKM8VsM7LB7HlIBUsEiO2CJW13gO1v7GxSxIW/3H/9YIZIdEBJu",
}


def register(client, **overrides):
    return client.post(f"{AUTH}/register", json={**USER, **overrides})


def login(client, password=USER["password"], email=USER["email"]):
    return client.post(f"{AUTH}/login", json={"email": email, "password": password})


def me(client, token):
    return client.get(f"{AUTH}/me", headers={"Authorization": f"Bearer {token}"})


def stored_hash(db):
    db.expire_all()
    return db.query(User).one().hashed_password


def test_register_login_and_read_profile(client, db):
    created = register(client)
    assert created.status_code == 201
    assert "password" not in created.text
    assert stored_hash(db).startswith("$argon2id$")

    token = login(client).json()["access_token"]
    profile = me(client, token)
    assert profile.status_code == 200
    assert profile.json()["email"] == USER["email"]


# Over 72 bytes made registration fail with HTTP 500 under passlib with bcrypt 5
@pytest.mark.parametrize("password", ["p" * 100, "ក" * 40])
def test_long_passwords_work_and_are_not_truncated(client, password):
    assert register(client, password=password).status_code == 201
    assert login(client, password).status_code == 200
    assert login(client, password[:-1]).status_code == 401


@pytest.mark.parametrize("password", ["short", "p" * 129])
def test_password_length_limits(client, password):
    assert register(client, password=password).status_code == 422


def test_duplicate_registration_is_a_conflict(client):
    register(client)
    assert register(client, username="other").status_code == 409
    assert register(client, email="other@example.com").status_code == 409


def test_duplicate_created_during_registration_is_a_conflict(client, db, monkeypatch):
    real_hash = auth_service.hash_password

    def competing_insert_then_hash(password):
        db.add(User(email=USER["email"], username="rival", full_name="Rival", hashed_password="x"))
        db.commit()
        return real_hash(password)

    monkeypatch.setattr(auth_service, "hash_password", competing_insert_then_hash)
    assert register(client).status_code == 409


@pytest.mark.parametrize("password,email", [("wrong-password", USER["email"]), (USER["password"], "no@example.com")])
def test_bad_credentials_are_rejected(client, password, email):
    register(client)
    assert login(client, password, email).status_code == 401


@pytest.mark.parametrize("password", LEGACY_HASHES)
def test_existing_bcrypt_users_can_sign_in_and_are_upgraded(client, db, password):
    db.add(User(email=USER["email"], username="old", full_name="Old", hashed_password=LEGACY_HASHES[password]))
    db.commit()

    assert login(client, "wrong-password").status_code == 401
    assert stored_hash(db) == LEGACY_HASHES[password]

    assert login(client, password).status_code == 200
    assert stored_hash(db).startswith("$argon2id$")
    assert login(client, password).status_code == 200


def test_change_password(client):
    register(client)
    token = login(client).json()["access_token"]
    response = client.put(
        f"{AUTH}/me/password",
        json={"current_password": USER["password"], "new_password": "New-Password-456"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 204
    assert login(client).status_code == 401
    assert login(client, "New-Password-456").status_code == 200


def forged(secret=None, **claims):
    payload = {"sub": "x", "type": "access", "exp": datetime.now(timezone.utc) + timedelta(minutes=5)}
    payload.update(claims)
    payload = {k: v for k, v in payload.items() if v is not None}
    return jwt.encode(payload, secret or settings.SECRET_KEY, algorithm="HS256")


def test_invalid_tokens_are_rejected(client):
    user_id = register(client).json()["id"]
    assert me(client, create_access_token(user_id)).status_code == 200

    bad = {
        "garbage": "not-a-token",
        "wrong secret": forged("another-secret-of-at-least-32-bytes!!", sub=user_id),
        "expired": create_access_token(user_id, timedelta(minutes=-1)),
        "no expiry": forged(sub=user_id, exp=None),
        "wrong type": forged(sub=user_id, type="refresh"),
        "unsigned": jwt.encode({"sub": user_id, "type": "access"}, None, algorithm="none"),
        "unknown user": create_access_token("missing"),
    }
    for reason, token in bad.items():
        assert me(client, token).status_code == 401, reason


@pytest.mark.parametrize("secret", [None, "", "too-short", "change-this-secret-key-in-production"])
def test_app_refuses_an_unsafe_secret(monkeypatch, secret):
    monkeypatch.delenv("SECRET_KEY", raising=False)
    if secret is not None:
        monkeypatch.setenv("SECRET_KEY", secret)
    with pytest.raises(ValidationError):
        Settings(_env_file=None)
