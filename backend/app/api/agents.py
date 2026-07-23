from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.database.models import CustomAgent
from app.services.agent_service import agent_service

router = APIRouter(prefix="/agents", tags=["AI Agents"])

@router.get("/")
async def list_agents(db: AsyncSession = Depends(get_db)):
    return await agent_service.get_all_agents(db)

@router.post("/")
async def create_custom_agent(
    payload: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    name = payload.get("name", "").strip()
    role = payload.get("role", "").strip()
    system_prompt = payload.get("system_prompt", "").strip()
    
    if not name or not role or not system_prompt:
        raise HTTPException(status_code=400, detail="Name, role, and system_prompt are required")
        
    description = payload.get("description", f"Custom agent for {role}")
    avatar = payload.get("avatar", "Bot")
    category = payload.get("category", "custom")
    temperature = float(payload.get("temperature", 0.7))
    
    agent = CustomAgent(
        name=name,
        role=role,
        description=description,
        system_prompt=system_prompt,
        avatar=avatar,
        category=category,
        temperature=temperature
    )
    db.add(agent)
    await db.commit()
    await db.refresh(agent)
    
    return agent
