import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.database.session import init_db

@pytest_asyncio.fixture(autouse=True)
async def setup_db():
    await init_db()

@pytest.mark.asyncio
async def test_root():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

@pytest.mark.asyncio
async def test_list_models():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/v1/models/")
    assert response.status_code == 200
    data = response.json()
    assert "models" in data

@pytest.mark.asyncio
async def test_list_agents():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/v1/agents/")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 4


@pytest.mark.asyncio
async def test_run_code_removed():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post("/api/v1/workspace/run-code", json={"code": "print(1)", "language": "python"})
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_dev_analyze_repo_blocks_outside_workspace():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post("/api/v1/dev/analyze-repo", json={"path": "/etc"})
    assert response.status_code == 403


@pytest.mark.asyncio
async def test_dev_test_api_blocks_internal_urls():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        for blocked in ["http://127.0.0.1:8000/", "http://169.254.169.254/latest/meta-data/", "file:///etc/passwd"]:
            response = await ac.post("/api/v1/dev/test-api", json={"url": blocked, "method": "GET"})
            assert response.status_code == 400


@pytest.mark.asyncio
async def test_upload_sanitizes_traversal_filename():
    import os
    from app.core.config import settings
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post(
            "/api/v1/knowledge/upload",
            files={"file": ("../../escaped.txt", b"safe test content", "text/plain")},
        )
    assert response.status_code == 200
    doc = response.json()["document"]
    assert doc["filename"] == "escaped.txt"
    assert not os.path.exists(os.path.join(settings.UPLOAD_DIR, "..", "..", "escaped.txt"))
