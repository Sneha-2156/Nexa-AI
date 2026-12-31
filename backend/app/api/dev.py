from typing import Dict, Any
from fastapi import APIRouter, Body, HTTPException
from app.services.dev_service import dev_service

router = APIRouter(prefix="/dev", tags=["Developer Tools"])


@router.post("/analyze-repo")
async def analyze_repo(payload: Dict[str, Any] = Body(...)):
    path = payload.get("path", ".")
    try:
        return await dev_service.analyze_directory(path)
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc))


@router.post("/test-api")
async def test_api(payload: Dict[str, Any] = Body(...)):
    url = payload.get("url", "")
    method = payload.get("method", "GET")
    headers = payload.get("headers", {})
    body = payload.get("body", {})

    if not url:
        raise HTTPException(status_code=400, detail="URL parameter is required")

    try:
        return await dev_service.execute_api_request(url, method, headers, body)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
