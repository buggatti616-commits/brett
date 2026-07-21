"""Backend API tests for RHP Properties lead capture + admin auth."""
import os
import requests
import pytest
from dotenv import load_dotenv
from pathlib import Path

# Load frontend .env to get REACT_APP_BACKEND_URL
FRONTEND_ENV = Path(__file__).resolve().parents[2] / "frontend" / ".env"
load_dotenv(FRONTEND_ENV)

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"
ADMIN_PASSWORD = "RHPofficial$"


@pytest.fixture(scope="module")
def api_client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- Lead creation ----------
class TestLeads:
    def test_create_lead_returns_full_object(self, api_client):
        payload = {
            "name": "TEST_John Doe",
            "email": "TEST_john@example.com",
            "phone": "+1-555-1234",
            "message": "TEST_ Interested in your communities.",
        }
        r = api_client.post(f"{API}/leads", json=payload, timeout=45)
        assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
        data = r.json()
        assert "id" in data and isinstance(data["id"], str) and len(data["id"]) > 0
        assert "created_at" in data
        assert data["name"] == payload["name"]
        assert data["email"] == payload["email"]
        assert data["phone"] == payload["phone"]
        assert data["message"] == payload["message"]

    def test_create_lead_without_phone(self, api_client):
        payload = {
            "name": "TEST_NoPhone",
            "email": "TEST_nophone@example.com",
            "message": "TEST_ optional phone omitted",
        }
        r = api_client.post(f"{API}/leads", json=payload, timeout=45)
        assert r.status_code == 200
        data = r.json()
        assert data["phone"] == ""
        assert "id" in data


# ---------- Admin auth ----------
class TestAdminAuth:
    def test_admin_wrong_password_returns_401(self, api_client):
        r = api_client.post(f"{API}/admin/leads", json={"password": "wrong"}, timeout=15)
        assert r.status_code == 401

    def test_admin_correct_password_returns_leads(self, api_client):
        # ensure at least one lead exists
        api_client.post(
            f"{API}/leads",
            json={
                "name": "TEST_AdminSeed",
                "email": "TEST_seed@example.com",
                "phone": "",
                "message": "TEST_ seeding for admin list",
            },
            timeout=45,
        )
        r = api_client.post(f"{API}/admin/leads", json={"password": ADMIN_PASSWORD}, timeout=30)
        assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 1
        # validate lead shape
        first = data[0]
        for k in ("id", "name", "email", "message", "created_at"):
            assert k in first, f"Missing field {k} in lead response"

    def test_admin_empty_password_returns_401(self, api_client):
        r = api_client.post(f"{API}/admin/leads", json={"password": ""}, timeout=15)
        assert r.status_code == 401
