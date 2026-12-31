from typing import Dict, Any
from urllib.parse import urlparse
from fastapi import APIRouter, Body, HTTPException
from app.services.ollama_service import ollama_service

router = APIRouter(prefix="/models", tags=["Models"])

@router.get("/")
async def get_models():
    is_online = await ollama_service.check_availability()
    models = await ollama_service.list_models()
    return {
        "is_ollama_online": is_online,
        "ollama_url": ollama_service.base_url,
        "models": models
    }

@router.post("/config")
async def update_ollama_config(payload: Dict[str, Any] = Body(...)):
    url = str(payload.get("ollama_url", "")).strip().rstrip("/")
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise HTTPException(status_code=400, detail="Valid http:// or https:// Ollama URL required")
    ollama_service.set_base_url(url)
    is_online = await ollama_service.check_availability()
    return {"ollama_url": ollama_service.base_url, "is_ollama_online": is_online}
