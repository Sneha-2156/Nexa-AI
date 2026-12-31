import json
from datetime import datetime
from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Body
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.database.session import get_db, AsyncSessionLocal
from app.database.models import Conversation, Message, Folder
from app.services.ollama_service import ollama_service
from app.services.rag_service import rag_service
from app.services.memory_service import memory_service
from app.services.agent_service import agent_service

router = APIRouter(prefix="/chat", tags=["Chat"])

@router.get("/conversations")
async def list_conversations(db: AsyncSession = Depends(get_db)):
    stmt = select(Conversation).order_by(Conversation.is_pinned.desc(), Conversation.updated_at.desc())
    res = await db.execute(stmt)
    convs = res.scalars().all()
    
    output = []
    conv_ids = [c.id for c in convs]
    last_msg_by_conv: Dict[str, str] = {}
    if conv_ids:
        m_stmt = (
            select(Message.conversation_id, Message.content)
            .where(Message.conversation_id.in_(conv_ids))
            .order_by(Message.timestamp.desc())
        )
        m_res = await db.execute(m_stmt)
        for cid, content in m_res.all():
            if cid not in last_msg_by_conv:
                last_msg_by_conv[cid] = content

    for c in convs:
        last_content = last_msg_by_conv.get(c.id)
        output.append({
            "id": c.id,
            "title": c.title,
            "folder_id": c.folder_id,
            "model": c.model,
            "is_pinned": c.is_pinned,
            "created_at": c.created_at.isoformat(),
            "updated_at": c.updated_at.isoformat(),
            "last_message": last_content[:100] if last_content else "Empty conversation"
        })
    return output

@router.post("/conversations")
async def create_conversation(
    payload: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    title = payload.get("title", "New Conversation")
    model = payload.get("model", "llama3")
    folder_id = payload.get("folder_id")
    system_prompt = payload.get("system_prompt")
    
    conv = Conversation(
        title=title,
        model=model,
        folder_id=folder_id,
        system_prompt=system_prompt
    )
    db.add(conv)
    await db.commit()
    await db.refresh(conv)
    return conv

@router.get("/conversations/{conv_id}")
async def get_conversation(conv_id: str, db: AsyncSession = Depends(get_db)):
    conv = await db.get(Conversation, conv_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    m_stmt = select(Message).where(Message.conversation_id == conv_id).order_by(Message.timestamp.asc())
    m_res = await db.execute(m_stmt)
    messages = m_res.scalars().all()
    
    return {
        "id": conv.id,
        "title": conv.title,
        "model": conv.model,
        "folder_id": conv.folder_id,
        "is_pinned": conv.is_pinned,
        "system_prompt": conv.system_prompt,
        "messages": [
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "sources": m.sources,
                "agent_id": m.agent_id,
                "model_used": m.model_used,
                "timestamp": m.timestamp.isoformat()
            } for m in messages
        ]
    }

@router.patch("/conversations/{conv_id}")
async def update_conversation(
    conv_id: str,
    payload: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    conv = await db.get(Conversation, conv_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    if "title" in payload:
        conv.title = payload["title"]
    if "is_pinned" in payload:
        conv.is_pinned = payload["is_pinned"]
    if "folder_id" in payload:
        conv.folder_id = payload["folder_id"]
    if "model" in payload:
        conv.model = payload["model"]
        
    await db.commit()
    return {"message": "Conversation updated", "conversation": conv}

@router.delete("/conversations/{conv_id}")
async def delete_conversation(conv_id: str, db: AsyncSession = Depends(get_db)):
    conv = await db.get(Conversation, conv_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    await db.delete(conv)
    await db.commit()
    return {"message": "Conversation deleted"}

@router.post("/conversations/{conv_id}/send")
async def send_message_stream(
    conv_id: str,
    payload: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    conv = await db.get(Conversation, conv_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    user_text = payload.get("content", "").strip()
    if not user_text:
        raise HTTPException(status_code=400, detail="Content cannot be empty")
        
    use_rag = payload.get("use_rag", True)
    use_memory = payload.get("use_memory", True)
    agent_id = payload.get("agent_id")
    selected_model = payload.get("model", conv.model)
    
    # 1. Save user message to database
    user_msg = Message(
        conversation_id=conv_id,
        role="user",
        content=user_text,
        agent_id=agent_id
    )
    db.add(user_msg)
    await db.commit()
    
    # Extract memories if enabled
    if use_memory:
        await memory_service.extract_and_store_facts(db, user_text, conv_id)

    # 2. Build context
    sources = []
    effective_prompt = user_text
    rag_warnings = []

    if use_rag:
        relevant_chunks, used_fallback, has_mismatch = await rag_service.search_relevant_chunks_with_status(db, user_text, top_k=3)
        if used_fallback:
            rag_warnings.append("Knowledge Vault embeddings unavailable; using keyword fallback.")
        if has_mismatch:
            rag_warnings.append("Some documents use older embeddings; re-index in Knowledge Vault.")
        if relevant_chunks:
            effective_prompt, sources = rag_service.build_rag_prompt(user_text, relevant_chunks)
    rag_warning = " ".join(rag_warnings) if rag_warnings else None

    # Fetch prior conversation history
    m_stmt = select(Message).where(Message.conversation_id == conv_id).order_by(Message.timestamp.asc())
    m_res = await db.execute(m_stmt)
    history_messages = m_res.scalars().all()

    formatted_history = []
    for m in history_messages[:-1]: # exclude the latest user message which we will send augmented
        formatted_history.append({"role": m.role, "content": m.content})
    formatted_history.append({"role": "user", "content": effective_prompt})

    # System Prompt Composition
    sys_prompt = conv.system_prompt or "You are Nexa AI, a local-first intelligent AI assistant."
    temperature = 0.7

    if agent_id:
        agent_info = await agent_service.get_agent_by_id(db, agent_id)
        if agent_info:
            sys_prompt = agent_info["system_prompt"]
            temperature = float(agent_info.get("temperature", 0.7))
            
    if use_memory:
        memories = await memory_service.get_active_memories(db)
        memory_ctx = memory_service.build_memory_system_context(memories)
        sys_prompt += memory_ctx

    async def event_generator():
        full_response = ""
        try:
            # Yield metadata header
            meta = {"type": "metadata", "sources": sources, "model": selected_model, "warning": rag_warning}
            yield f"data: {json.dumps(meta)}\n\n"
            
            async for chunk in ollama_service.chat_stream(
                messages=formatted_history,
                model=selected_model,
                system=sys_prompt, # pyright: ignore[reportArgumentType]
                temperature=temperature,
            ):
                full_response += chunk
                payload_chunk = {"type": "content", "delta": chunk}
                yield f"data: {json.dumps(payload_chunk)}\n\n"
                
            # Save assistant message in DB after stream completes
            async with AsyncSessionLocal() as session:
                asst_msg = Message(
                    conversation_id=conv_id,
                    role="assistant",
                    content=full_response,
                    sources=sources,
                    agent_id=agent_id,
                    model_used=selected_model
                )
                session.add(asst_msg)

                conv_obj = await session.get(Conversation, conv_id)
                if conv_obj:
                    conv_obj.updated_at = datetime.utcnow()
                    # Auto generate title if first user turn
                    if len(history_messages) <= 2 and (conv.title == "New Conversation" or not conv.title): # pyright: ignore[reportGeneralTypeIssues]
                        clean_title = user_text[:30] + ("..." if len(user_text) > 30 else "")
                        conv_obj.title = clean_title

                await session.commit()

            yield f"data: {json.dumps({'type': 'done'})}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")

# Folders management
@router.get("/folders")
async def list_folders(db: AsyncSession = Depends(get_db)):
    stmt = select(Folder).order_by(Folder.created_at.asc())
    res = await db.execute(stmt)
    return res.scalars().all()

@router.post("/folders")
async def create_folder(payload: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    name = payload.get("name", "New Folder")
    color = payload.get("color", "#6366f1")
    folder = Folder(name=name, color=color)
    db.add(folder)
    await db.commit()
    await db.refresh(folder)
    return folder
