import bcrypt

from backend.admin_auth import create_admin_token, read_admin_token, verify_admin_credentials


def test_admin_credentials_are_case_insensitive_and_password_checked(monkeypatch):
    password_hash = bcrypt.hashpw(b"correct horse battery staple", bcrypt.gensalt()).decode()
    monkeypatch.setenv("ADMIN_EMAIL", "curator@example.com")
    monkeypatch.setenv("ADMIN_PASSWORD_HASH", password_hash)

    assert verify_admin_credentials("CURATOR@example.com", "correct horse battery staple")
    assert not verify_admin_credentials("curator@example.com", "incorrect")
    assert not verify_admin_credentials("other@example.com", "correct horse battery staple")


def test_admin_token_requires_valid_signature_and_configured_account(monkeypatch):
    monkeypatch.setenv("ADMIN_EMAIL", "curator@example.com")
    monkeypatch.setenv("ADMIN_JWT_SECRET", "a-secret-that-is-long-enough-for-tests-123")
    token = create_admin_token("CURATOR@example.com")

    assert read_admin_token(token) == "curator@example.com"
    monkeypatch.setenv("ADMIN_EMAIL", "other@example.com")
    assert read_admin_token(token) is None
    monkeypatch.setenv("ADMIN_EMAIL", "curator@example.com")
    monkeypatch.setenv("ADMIN_JWT_SECRET", "another-secret-that-is-long-enough-456")
    assert read_admin_token(token) is None


def test_admin_tokens_are_disabled_without_long_signing_secret(monkeypatch):
    monkeypatch.setenv("ADMIN_EMAIL", "curator@example.com")
    monkeypatch.setenv("ADMIN_JWT_SECRET", "too-short")

    assert read_admin_token("anything") is None
