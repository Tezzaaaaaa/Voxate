from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_reports_local_service():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["product"] == "Voxate"
    assert response.json()["storage"] == "local"


def test_voices_endpoint_always_returns_a_list():
    response = client.get("/api/voices")
    assert response.status_code == 200
    assert isinstance(response.json()["voices"], list)


def test_projects_endpoint_returns_local_library():
    response = client.get("/api/projects")
    assert response.status_code == 200
    assert isinstance(response.json()["projects"], list)


def test_tts_rejects_unsupported_format():
    response = client.post("/api/tts", json={"text": "hello", "output_format": "mp3"})
    assert response.status_code == 400


def test_tts_rejects_path_like_voice_identifier():
    response = client.post("/api/tts", json={"text": "hello", "voice_id": "../secret"})
    assert response.status_code == 400
