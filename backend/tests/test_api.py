import os
import tempfile

# Isolate tests from the real database and upload/vector directories
_TEST_TMP_DIR = tempfile.mkdtemp(prefix="nexa_test_")
os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{os.path.join(_TEST_TMP_DIR, 'test_nexa.db')}"
os.environ["UPLOAD_DIR"] = os.path.join(_TEST_TMP_DIR, "uploads")
os.environ["VECTOR_DIR"] = os.path.join(_TEST_TMP_DIR, "vectorstore")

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


@pytest.mark.asyncio
async def test_models_config_validation():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        bad = await ac.post("/api/v1/models/config", json={"ollama_url": "ftp://invalid"})
        assert bad.status_code == 400
        good = await ac.post("/api/v1/models/config", json={"ollama_url": "http://localhost:11434"})
        assert good.status_code == 200
        assert good.json()["ollama_url"] == "http://localhost:11434"


@pytest.mark.asyncio
async def test_memory_privacy_and_explicit_remember():
    from app.database.session import AsyncSessionLocal
    from app.services.memory_service import memory_service
    async with AsyncSessionLocal() as session:
        await memory_service.add_memory(session, "User likes dark mode", privacy_level="normal")
        await memory_service.add_memory(session, "Secret API token", privacy_level="sensitive")
        await memory_service.extract_and_store_facts(session, "my name is sam and i like tea", "conv-1")
        await memory_service.extract_and_store_facts(session, "Do you remember my name?", "conv-1b")
        await memory_service.extract_and_store_facts(session, "remember that I prefer tea and my name is José", "conv-2")
        await memory_service.extract_and_store_facts(session, "remember that I use Node.js", "conv-3")
        active = await memory_service.get_active_memories(session)
        contents = [m.content for m in active]
        assert "User likes dark mode" in contents
        assert "Secret API token" not in contents
        assert "I prefer tea and my name is José" in contents
        assert "I use Node.js" in contents
        assert "my name?" not in contents
        assert "my name" not in contents
        assert "User's name is sam and i like tea" not in contents
        assert "User's name is sam" not in contents


@pytest.mark.asyncio
async def test_chat_stream_raises_on_unreachable_ollama_and_formats_system_message(monkeypatch):
    from app.services.ollama_service import OllamaService
    svc = OllamaService()
    svc.base_url = "http://127.0.0.1:1"  # unreachable port

    with pytest.raises(RuntimeError, match="Ollama error|Cannot reach Ollama"):
        async for _ in svc.chat_stream(
            messages=[{"role": "user", "content": "hi"}],
            model="missing-model",
            system="You are a test system.",
        ):
            pass

    captured = {}

    class DummyStream:
        status_code = 200
        async def __aenter__(self):
            return self
        async def __aexit__(self, *args):
            return False
        async def aiter_lines(self):
            yield '{"message": {"content": "ok"}, "done": true}'

    class DummyClient:
        def __init__(self, *args, **kwargs):
            pass
        async def __aenter__(self):
            return self
        async def __aexit__(self, *args):
            return False
        def stream(self, method, url, json=None):
            captured["payload"] = json
            return DummyStream()

    monkeypatch.setattr("app.services.ollama_service.httpx.AsyncClient", DummyClient)
    chunks = []
    async for chunk in svc.chat_stream(
        messages=[{"role": "user", "content": "hi"}],
        model="llama3",
        system="System prompt here",
    ):
        chunks.append(chunk)

    assert chunks == ["ok"]
    assert "system" not in captured["payload"]
    assert captured["payload"]["messages"][0] == {"role": "system", "content": "System prompt here"}
    assert captured["payload"]["messages"][1] == {"role": "user", "content": "hi"}


@pytest.mark.asyncio
async def test_list_models_empty_when_ollama_offline():
    from app.services.ollama_service import OllamaService
    svc = OllamaService()
    svc.base_url = "http://127.0.0.1:1"
    models = await svc.list_models()
    assert models == []


@pytest.mark.asyncio
async def test_knowledge_search_drops_low_scores_and_reindex_refuses_when_offline():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        await ac.post(
            "/api/v1/knowledge/upload",
            files={"file": ("cats.txt", b"Cats sleep for twelve to sixteen hours a day.", "text/plain")},
        )
        match_res = await ac.post("/api/v1/knowledge/search", json={"query": "how long do cats sleep"})
        assert match_res.status_code == 200
        m_data = match_res.json()
        assert m_data["used_fallback"] is True
        assert len(m_data["results"]) >= 1
        assert m_data["results"][0]["filename"] == "cats.txt"

        search_res = await ac.post("/api/v1/knowledge/search", json={"query": "what is the GDP of France"})
        assert search_res.status_code == 200
        s_data = search_res.json()
        assert s_data["embedding_model"] == "nomic-embed-text"
        assert s_data["used_fallback"] is True
        assert "nomic-embed-text" in (s_data["warning"] or "")
        assert s_data["results"] == []  # Unrelated 0.0-score document must not be returned

        reindex_res = await ac.post("/api/v1/knowledge/reindex")
        assert reindex_res.status_code == 503
