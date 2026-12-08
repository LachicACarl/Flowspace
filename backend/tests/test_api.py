from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_does_not_return_demo_data():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "flowspace-api"}
    assert "demo" not in response.json()


def test_auth_endpoints_do_not_issue_fake_credentials():
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "anyone@example.com", "password": "not-a-real-password"},
    )
    assert response.status_code == 503
    assert "access_token" not in response.json()


def test_protected_data_endpoints_fail_closed():
    for path in ("/api/v1/users", "/api/v1/workspaces", "/api/v1/pages", "/api/v1/tasks", "/api/v1/databases"):
        response = client.get(path)
        assert response.status_code == 503, path


def test_attachment_endpoints_do_not_return_fake_upload_urls():
    response = client.post(
        "/api/v1/attachments/presign",
        json={"filename": "file.pdf", "content_type": "application/pdf", "size": 1000},
    )
    assert response.status_code == 503
    assert "upload_url" not in response.json()
