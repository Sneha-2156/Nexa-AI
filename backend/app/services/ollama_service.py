import json
import os
import re
import hashlib
import math
import httpx
from typing import AsyncGenerator, List, Dict, Any, Optional
from app.core.config import settings

FALLBACK_MODELS = [
    {"name": "llama3:latest", "details": {"parameter_size": "8B", "family": "llama"}},
    {"name": "phi3:latest", "details": {"parameter_size": "3.8B", "family": "phi"}},
    {"name": "mistral:latest", "details": {"parameter_size": "7B", "family": "mistral"}},
    {"name": "qwen2:latest", "details": {"parameter_size": "7B", "family": "qwen"}},
    {"name": "deepseek-r1:latest", "details": {"parameter_size": "7B", "family": "deepseek"}}
]


def _config_file_path() -> str:
    data_root = os.path.dirname(os.path.abspath(settings.UPLOAD_DIR))
    os.makedirs(data_root, exist_ok=True)
    return os.path.join(data_root, "runtime_config.json")


class OllamaService:
    def __init__(self):
        self.base_url = self._load_base_url()

    def _load_base_url(self) -> str:
        cfg_path = _config_file_path()
        if os.path.exists(cfg_path):
            try:
                with open(cfg_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    if data.get("ollama_url"):
                        return str(data["ollama_url"]).rstrip("/")
            except Exception:
                pass
        return settings.OLLAMA_BASE_URL.rstrip("/")

    def set_base_url(self, url: str) -> str:
        cleaned = url.strip().rstrip("/")
        self.base_url = cleaned
        cfg_path = _config_file_path()
        data = {}
        if os.path.exists(cfg_path):
            try:
                with open(cfg_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
            except Exception:
                data = {}
        data["ollama_url"] = cleaned
        with open(cfg_path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
        return cleaned

    async def check_availability(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=2.0) as client:
                res = await client.get(f"{self.base_url}/api/version")
                return res.status_code == 200
        except Exception:
            return False

    async def list_models(self) -> List[Dict[str, Any]]:
        try:
            async with httpx.AsyncClient(timeout=3.0) as client:
                res = await client.get(f"{self.base_url}/api/tags")
                if res.status_code == 200:
                    models_data = res.json().get("models", [])
                    if models_data:
                        return models_data
        except Exception:
            pass
        return FALLBACK_MODELS

    async def generate_embedding(self, text: str, model: str = "llama3") -> List[float]:
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.post(
                    f"{self.base_url}/api/embeddings",
                    json={"model": model, "prompt": text}
                )
                if res.status_code == 200:
                    return res.json().get("embedding", [])
        except Exception:
            pass

        # Local deterministic feature-hashed bag-of-words fallback (128-dim)
        vec = [0.0] * 128
        tokens = re.findall(r"[a-z0-9_]+", text.lower())
        for tok in tokens:
            digest = hashlib.md5(tok.encode("utf-8")).digest()
            idx = int.from_bytes(digest[:2], "big") % 128
            sign = 1.0 if (digest[2] & 1) == 0 else -1.0
            vec[idx] += sign
        norm = math.sqrt(sum(v * v for v in vec)) or 1.0
        return [v / norm for v in vec]

    async def chat_stream(
        self,
        messages: List[Dict[str, str]],
        model: str = "llama3",
        system: Optional[str] = None,
        temperature: float = 0.7
    ) -> AsyncGenerator[str, None]:
        chat_messages = (
            [{"role": "system", "content": system}, *messages]
            if system
            else list(messages)
        )
        payload = {
            "model": model,
            "messages": chat_messages,
            "stream": True,
            "options": {"temperature": temperature}
        }

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                async with client.stream("POST", f"{self.base_url}/api/chat", json=payload) as response:
                    if response.status_code != 200:
                        err_bytes = await response.aread()
                        err_text = err_bytes.decode("utf-8", errors="ignore").strip()
                        raise RuntimeError(
                            f"Ollama error ({response.status_code}) for model '{model}': {err_text or 'Request failed'}"
                        )

                    async for line in response.aiter_lines():
                        if not line:
                            continue
                        try:
                            data = json.loads(line)
                            if data.get("error"):
                                raise RuntimeError(str(data["error"]))
                            chunk = data.get("message", {}).get("content", "")
                            if chunk:
                                yield chunk
                            if data.get("done", False):
                                break
                        except json.JSONDecodeError:
                            continue
        except httpx.HTTPError as exc:
            raise RuntimeError(f"Cannot reach Ollama at {self.base_url}: {exc}") from exc


ollama_service = OllamaService()
