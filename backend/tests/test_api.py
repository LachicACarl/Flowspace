from fastapi.testclient import TestClient
from app.main import app
client = TestClient(app)
def test_health_is_demo():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["demo"] is True
def test_pages_return_mock_collection():
    response = client.get("/api/v1/pages")
    assert response.status_code == 200
    assert response.json()["total"] >= 1
    assert response.json()["items"][0]["title"] == "Product launch plan"
def test_login_does_not_issue_a_real_credential():
    response = client.post("/api/v1/auth/login", json={"email":"maya@flowspace.demo","password":"ignored"})
    assert response.status_code == 200
    assert response.json()["demo"] is True


def test_required_api_contract_paths_are_registered():
    paths = app.openapi()["paths"]
    required = {
        ("GET", "/api/v1/health"),
        ("POST", "/api/v1/auth/register"), ("POST", "/api/v1/auth/login"),
        ("POST", "/api/v1/auth/logout"), ("POST", "/api/v1/auth/forgot-password"),
        ("GET", "/api/v1/auth/me"), ("GET", "/api/v1/users"),
        ("GET", "/api/v1/workspaces"), ("GET", "/api/v1/pages"),
        ("GET", "/api/v1/pages/{page_id}/blocks"), ("PUT", "/api/v1/pages/{page_id}/blocks"),
        ("GET", "/api/v1/databases"), ("GET", "/api/v1/tasks"),
        ("GET", "/api/v1/search"), ("POST", "/api/v1/attachments/presign"),
    }
    actual = {(method.upper(), path) for path, operations in paths.items() for method in operations}
    assert required <= actual

def test_page_create_validates_required_title():
    response = client.post("/api/v1/pages", json={})
    assert response.status_code == 422
