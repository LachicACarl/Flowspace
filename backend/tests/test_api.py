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
    response = client.post("/api/v1/auth/login", json={"email":"maya@flowspace.demo","password":"demo-password"})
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
    assert response.json()["detail"] == "Request validation failed"
    assert response.json()["errors"]

def test_unknown_page_returns_typed_not_found_error():
    response = client.get("/api/v1/pages/not-a-real-id")
    assert response.status_code == 404
    assert response.json()["detail"].startswith("Page")

def test_search_uses_query_and_returns_empty_for_no_match():
    matching = client.get("/api/v1/search", params={"q": "launch"})
    missing = client.get("/api/v1/search", params={"q": "no-such-item"})
    assert matching.status_code == 200
    assert matching.json()["results"][0]["id"] == "pg_launch"
    assert missing.status_code == 200
    assert missing.json()["results"] == []

def test_task_create_rejects_unknown_status():
    response = client.post("/api/v1/tasks", json={"title":"Test","status":"Blocked"})
    assert response.status_code == 422


def test_smoke_all_api_contract_operations():
    requests = [
        ("GET", "/api/v1/health", None, 200),
        ("POST", "/api/v1/auth/register", {"name":"Demo User","email":"demo@example.com","password":"demo-password"}, 201),
        ("POST", "/api/v1/auth/login", {"email":"maya@flowspace.demo","password":"demo-password"}, 200),
        ("POST", "/api/v1/auth/logout", None, 200),
        ("POST", "/api/v1/auth/forgot-password", {"email":"maya@flowspace.demo"}, 200),
        ("GET", "/api/v1/auth/me", None, 200),
        ("GET", "/api/v1/users", None, 200),
        ("GET", "/api/v1/users/usr_demo_1", None, 200),
        ("PATCH", "/api/v1/users/usr_demo_1", {"role":"Editor"}, 200),
        ("PATCH", "/api/v1/users/usr_demo_1/status", {"status":"Inactive"}, 200),
        ("GET", "/api/v1/workspaces", None, 200),
        ("POST", "/api/v1/workspaces", {"name":"Demo space"}, 201),
        ("GET", "/api/v1/workspaces/ws_demo", None, 200),
        ("PATCH", "/api/v1/workspaces/ws_demo", {"name":"Renamed"}, 200),
        ("DELETE", "/api/v1/workspaces/ws_demo", None, 204),
        ("GET", "/api/v1/pages", None, 200),
        ("POST", "/api/v1/pages", {"title":"Demo page"}, 201),
        ("GET", "/api/v1/pages/pg_launch", None, 200),
        ("PATCH", "/api/v1/pages/pg_launch", {"title":"Renamed"}, 200),
        ("GET", "/api/v1/pages/pg_launch/blocks", None, 200),
        ("PUT", "/api/v1/pages/pg_launch/blocks", {"blocks":[{"id":"b1","type":"paragraph","content":{"text":"Demo"}}]}, 200),
        ("DELETE", "/api/v1/pages/pg_launch", None, 204),
        ("GET", "/api/v1/databases", None, 200),
        ("POST", "/api/v1/databases", {"name":"Demo database"}, 201),
        ("GET", "/api/v1/databases/db_content", None, 200),
        ("PATCH", "/api/v1/databases/db_content", {"name":"Renamed"}, 200),
        ("GET", "/api/v1/databases/db_content/rows", None, 200),
        ("POST", "/api/v1/databases/db_content/rows", {"properties":{"Name":"Demo row"}}, 201),
        ("DELETE", "/api/v1/databases/db_content", None, 204),
        ("GET", "/api/v1/tasks", None, 200),
        ("POST", "/api/v1/tasks", {"title":"Demo task"}, 201),
        ("GET", "/api/v1/tasks/task_1", None, 200),
        ("PATCH", "/api/v1/tasks/task_1", {"status":"Done"}, 200),
        ("DELETE", "/api/v1/tasks/task_1", None, 204),
        ("GET", "/api/v1/search?q=launch", None, 200),
        ("POST", "/api/v1/attachments/presign", {"filename":"demo.pdf","content_type":"application/pdf","size":1024}, 201),
        ("GET", "/api/v1/attachments/att_demo", None, 200),
    ]
    for method, path, body, expected_status in requests:
        response = client.request(method, path, json=body) if body is not None else client.request(method, path)
        assert response.status_code == expected_status, f"{method} {path}: {response.text}"
        if expected_status != 204:
            assert response.json()["demo"] is True, f"{method} {path} omitted demo marker"
