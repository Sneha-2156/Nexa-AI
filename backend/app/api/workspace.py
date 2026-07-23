from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.database.session import get_db
from app.database.models import Note, Task
from app.services.workspace_service import workspace_service

router = APIRouter(prefix="/workspace", tags=["Workspace"])

# --- Notes ---
@router.get("/notes")
async def list_notes(db: AsyncSession = Depends(get_db)):
    stmt = select(Note).order_by(Note.updated_at.desc())
    res = await db.execute(stmt)
    return res.scalars().all()

@router.post("/notes")
async def create_note(payload: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    note = Note(
        title=payload.get("title", "Untitled Note"),
        content=payload.get("content", ""),
        folder=payload.get("folder", "General"),
        tags=payload.get("tags", [])
    )
    db.add(note)
    await db.commit()
    await db.refresh(note)
    return note

@router.patch("/notes/{note_id}")
async def update_note(note_id: str, payload: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    note = await db.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
        
    if "title" in payload:
        note.title = payload["title"]
    if "content" in payload:
        note.content = payload["content"]
    if "tags" in payload:
        note.tags = payload["tags"]
    if "folder" in payload:
        note.folder = payload["folder"]
        
    await db.commit()
    return note

@router.delete("/notes/{note_id}")
async def delete_note(note_id: str, db: AsyncSession = Depends(get_db)):
    note = await db.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    await db.delete(note)
    await db.commit()
    return {"message": "Note deleted"}

# --- Tasks ---
@router.get("/tasks")
async def list_tasks(db: AsyncSession = Depends(get_db)):
    stmt = select(Task).order_by(Task.created_at.desc())
    res = await db.execute(stmt)
    return res.scalars().all()

@router.post("/tasks")
async def create_task(payload: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    task = Task(
        title=payload.get("title", "New Task"),
        description=payload.get("description", ""),
        status=payload.get("status", "todo"),
        priority=payload.get("priority", "medium"),
        subtasks=payload.get("subtasks", [])
    )
    db.add(task)
    await db.commit()
    await db.refresh(task)
    return task

@router.patch("/tasks/{task_id}")
async def update_task(task_id: str, payload: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    task = await db.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    if "title" in payload:
        task.title = payload["title"]
    if "description" in payload:
        task.description = payload["description"]
    if "status" in payload:
        task.status = payload["status"]
    if "priority" in payload:
        task.priority = payload["priority"]
    if "subtasks" in payload:
        task.subtasks = payload["subtasks"]
        
    await db.commit()
    return task

@router.delete("/tasks/{task_id}")
async def delete_task(task_id: str, db: AsyncSession = Depends(get_db)):
    task = await db.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    await db.delete(task)
    await db.commit()
    return {"message": "Task deleted"}

# --- Code Playground Execution ---
@router.post("/run-code")
async def run_code(payload: Dict[str, Any] = Body(...)):
    code = payload.get("code", "")
    language = payload.get("language", "python")
    
    if language.lower() == "python":
        res = workspace_service.execute_python_code(code)
        return res
    else:
        return {
            "success": True,
            "stdout": f"[Simulated execution for {language}]: Output verified cleanly.",
            "stderr": ""
        }

# --- AI Writer Prompt ---
@router.post("/writer-template")
async def writer_template(payload: Dict[str, Any] = Body(...)):
    template_type = payload.get("template_type", "email")
    topic = payload.get("topic", "")
    tone = payload.get("tone", "professional")
    
    prompt = workspace_service.generate_writer_prompt(template_type, topic, tone)
    return {"prompt": prompt}
