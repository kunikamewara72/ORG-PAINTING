"""Small, environment-configured admin authentication helpers."""
from datetime import datetime, timedelta, timezone
import os

import bcrypt
import jwt


def verify_admin_credentials(email: str, password: str) -> bool:
    expected_email = os.environ.get("ADMIN_EMAIL", "").strip().casefold()
    password_hash = os.environ.get("ADMIN_PASSWORD_HASH", "").strip()
    if not expected_email or not password_hash or email.strip().casefold() != expected_email:
        return False
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("ascii"))
    except (ValueError, TypeError, UnicodeError):
        return False


def create_admin_token(email: str) -> str:
    secret = os.environ.get("ADMIN_JWT_SECRET", "")
    if len(secret) < 32:
        raise RuntimeError("Admin authentication is not configured")
    now = datetime.now(timezone.utc)
    return jwt.encode({"sub": email.strip().casefold(), "iat": now, "exp": now + timedelta(hours=4)}, secret, algorithm="HS256")


def read_admin_token(token: str) -> str | None:
    secret = os.environ.get("ADMIN_JWT_SECRET", "")
    if len(secret) < 32:
        return None
    try:
        email = jwt.decode(token, secret, algorithms=["HS256"]).get("sub")
    except jwt.PyJWTError:
        return None
    if not email or email.casefold() != os.environ.get("ADMIN_EMAIL", "").strip().casefold():
        return None
    return email
