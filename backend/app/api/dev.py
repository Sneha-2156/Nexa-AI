from typing import Dict, Any
from fastapi import APIRouter, Body
from app.services.dev_service import dev_service

router = APIRouter(prefix="/dev", tags=["Developer Tools"])

@router.post("/analyze-repo")
async def analyze_repo(payload: Dict[str, Any] = Body(...)):
    path = payload.get("path", ".")
    res = await dev_service.analyze_directory(path)
    return res

@router.post("/test-api")
async def test_api(payload: Dict[str, Any] = Body(...)):
    url = payload.get("url", "")
    method = payload.get("method", "GET")
    headers = payload.get("headers", {})
    body = payload.get("body", {})
    
    if not url:
        return {"error": "URL parameter is required"}
        
    res = await dev_service.execute_api_request(url, method, headers, body)
    return res
