from fastapi import APIRouter
from app.services.ollama_service import ollama_service

router = APIRouter(prefix="/models", tags=["Models"])

@router.get("/")
async def get_models():
    is_online = await ollama_service.check_availability()
    models = await ollama_service.list_models()
    return {
        "is_ollama_online": is_online,
        "models": models
    }
