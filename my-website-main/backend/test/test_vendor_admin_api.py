"""HTTP coverage for the public vendor form and protected admin workflow."""
import os
import sys
from pathlib import Path

import bcrypt
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))
os.environ.setdefault("MONGO_URL", "mongodb://127.0.0.1:27017")
os.environ.setdefault("DB_NAME", "rachivyora_test")
import server  # noqa: E402


class FakeCursor:
    def __init__(self, rows):
        self.rows = rows

    def sort(self, *_args):
        self.rows = sorted(self.rows, key=lambda row: row["created_at"], reverse=True)
        return self

    def limit(self, _limit):
        return self

    async def to_list(self, limit):
        return self.rows[:limit]


class FakeCollection:
    def __init__(self):
        self.rows = []

    async def create_indexes(self, _indexes):
        return []

    async def count_documents(self, _query):
        return len(self.rows)

    async def insert_one(self, row):
        self.rows.append(dict(row))

    def find(self, _query, _projection):
        return FakeCursor([dict(row) for row in self.rows])

    async def update_one(self, query, update):
        for row in self.rows:
            if row["id"] == query["id"]:
                row.update(update["$set"])
                return type("UpdateResult", (), {"matched_count": 1})()
        return type("UpdateResult", (), {"matched_count": 0})()


class FakeDatabase:
    def __init__(self):
        self.collections = {}

    def __getitem__(self, name):
        return self.collections.setdefault(name, FakeCollection())

    def __getattr__(self, name):
        if name.startswith("__"):
            raise AttributeError(name)
        return self[name]


def test_vendor_application_and_protected_admin_review(monkeypatch):
    monkeypatch.setenv("ADMIN_EMAIL", "curator@example.com")
    monkeypatch.setenv("ADMIN_PASSWORD_HASH", bcrypt.hashpw(b"a-safe-test-password", bcrypt.gensalt()).decode())
    monkeypatch.setenv("ADMIN_JWT_SECRET", "test-only-signing-secret-with-over-32-characters")
    server.db = FakeDatabase()

    application = {
        "name": "Mira Artist",
        "email": "mira@example.com",
        "phone": "+91 98765 43210",
        "location": "Udaipur, India",
        "medium": "Watercolor",
        "portfolio_url": None,
        "biography": "I make watercolor studies of old streets and lived-in spaces.",
    }

    with TestClient(server.app) as client:
        submitted = client.post("/api/vendor-applications", json=application)
        assert submitted.status_code == 201
        application_id = submitted.json()["id"]

        assert client.get("/api/admin/vendor-applications").status_code == 401
        bad_login = client.post("/api/admin/login", json={"email": "curator@example.com", "password": "wrong"})
        assert bad_login.status_code == 401

        login = client.post("/api/admin/login", json={"email": "curator@example.com", "password": "a-safe-test-password"})
        assert login.status_code == 200
        headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
        listed = client.get("/api/admin/vendor-applications", headers=headers)
        assert listed.status_code == 200
        assert listed.json()[0]["id"] == application_id
        assert listed.json()[0]["status"] == "pending"

        approved = client.patch(f"/api/admin/vendor-applications/{application_id}", json={"status": "approved"}, headers=headers)
        assert approved.status_code == 200
        assert approved.json()["status"] == "approved"
        invalid_status = client.patch(f"/api/admin/vendor-applications/{application_id}", json={"status": "published"}, headers=headers)
        assert invalid_status.status_code == 422
