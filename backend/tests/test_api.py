from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint_is_available_without_demo_identity():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "flowspace-api"}
    assert "demo" not in response.json()


def test_login_does_not_issue_fabricated_credentials():
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "person@example.com", "password": "not-a-real-password"},
    )
    assert response.status_code == 503
    assert "access_token" not in response.json()


def test_all_workspace_data_endpoints_fail_closed():
    paths = [
        "/api/v1/users",
        "/api/v1/workspaces",
        "/api/v1/pages",
        "/api/v1/tasks",
        "/api/v1/databases",
        "/api/v1/search?q=anything",
    ]
    for path in paths:
        response = client.get(path)
        assert response.status_code == 503, path


def test_attachment_endpoint_does_not_return_fake_upload_location():
    response = client.post(
        "/api/v1/attachments/presign",
        json={"filename": "file.pdf", "content_type": "application/pdf", "size": 1024},
    )
    assert response.status_code == 503
    assert "upload_url" not in response.json()


def test_health_does_not_disclose_demo_markers():
    response = client.get("/")
    assert response.status_code == 200
    assert "demo" not in response.json()
