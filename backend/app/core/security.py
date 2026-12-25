from datetime import datetime, timedelta, timezone
from typing import Optional

import bcrypt
import jwt
from pwdlib import PasswordHash
from pwdlib.hashers.argon2 import Argon2Hasher

from app.core.config import settings

_password_hash = PasswordHash((Argon2Hasher(),))

# bcrypt reads only the first 72 bytes of a password. The library used before
# Argon2 truncated silently, so verification must do the same.
_BCRYPT_MAX_BYTES = 72


def hash_password(password: str) -> str:
    return _password_hash.hash(password)


def is_legacy_hash(hashed_password: str) -> bool:
    return hashed_password.startswith("$2")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    if is_legacy_hash(hashed_password):
        return bcrypt.checkpw(
            plain_password.encode()[:_BCRYPT_MAX_BYTES], hashed_password.encode()
        )
    return _password_hash.verify(plain_password, hashed_password)


def create_access_token(subject: str, expires_delta: Optional[timedelta] = None) -> str:
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    payload = {"sub": subject, "exp": expire, "type": "access"}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_access_token(token: str) -> Optional[str]:
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
            options={"require": ["exp", "sub"]},
        )
    except jwt.InvalidTokenError:
        return None
    if payload.get("type") != "access":
        return None
    return payload["sub"]
