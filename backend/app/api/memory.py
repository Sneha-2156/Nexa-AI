from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.database.session import get_db
from app.database.models import MemoryItem
from app.services.memory_service import memory_service

router = APIRouter(prefix="/memory", tags=["Personal Memory"])

@router.get("/")
async def get_memories(db: AsyncSession = Depends(get_db)):
    stmt = select(MemoryItem).order_by(MemoryItem.created_at.desc())
    res = await db.execute(stmt)
    memories = res.scalars().all()
    return memories

@router.post("/")
async def create_memory(
    payload: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    content = payload.get("content", "").strip()
    if not content:
        raise HTTPException(status_code=400, detail="Memory content required")
        
    category = payload.get("category", "general")
    privacy_level = payload.get("privacy_level", "normal")
    
    memory = await memory_service.add_memory(
        db, content=content, category=category, privacy_level=privacy_level
    )
    return memory

@router.patch("/{memory_id}")
async def update_memory(
    memory_id: str,
    payload: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    mem = await db.get(MemoryItem, memory_id)
    if not mem:
        raise HTTPException(status_code=404, detail="Memory item not found")
        
    if "content" in payload:
        mem.content = payload["content"]
    if "is_active" in payload:
        mem.is_active = payload["is_active"]
    if "privacy_level" in payload:
        mem.privacy_level = payload["privacy_level"]
    if "category" in payload:
        mem.category = payload["category"]
        
    await db.commit()
    return mem

@router.delete("/{memory_id}")
async def delete_memory(memory_id: str, db: AsyncSession = Depends(get_db)):
    mem = await db.get(MemoryItem, memory_id)
    if not mem:
        raise HTTPException(status_code=404, detail="Memory item not found")
    await db.delete(mem)
    await db.commit()
    return {"message": "Memory deleted"}
