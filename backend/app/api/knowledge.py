import os
import uuid
import shutil
from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.database.session import get_db
from app.database.models import Document, DocumentChunk  # noqa: F401
from app.services.rag_service import rag_service
from app.core.config import settings

router = APIRouter(prefix="/knowledge", tags=["Knowledge Vault"])

@router.get("/documents")
async def list_documents(db: AsyncSession = Depends(get_db)):
    stmt = select(Document).order_by(Document.upload_date.desc())
    res = await db.execute(stmt)
    docs = res.scalars().all()
    return docs

MAX_UPLOAD_BYTES = 20 * 1024 * 1024  # 20 MB

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db)
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename required")

    safe_name = os.path.basename(file.filename).strip()
    if not safe_name or safe_name in (".", ".."):
        raise HTTPException(status_code=400, detail="Invalid filename")

    upload_root = os.path.realpath(settings.UPLOAD_DIR)
    unique_name = f"{uuid.uuid4().hex}_{safe_name}"
    file_path = os.path.realpath(os.path.join(upload_root, unique_name))
    if not file_path.startswith(upload_root + os.sep):
        raise HTTPException(status_code=400, detail="Invalid upload path")

    file_size = 0
    try:
        with open(file_path, "wb") as buffer:
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                file_size += len(chunk)
                if file_size > MAX_UPLOAD_BYTES:
                    raise HTTPException(status_code=413, detail="File exceeds 20 MB upload limit")
                buffer.write(chunk)
    except HTTPException:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise
    file_ext = os.path.splitext(safe_name)[1].lstrip(".").lower() or "txt"
    
    doc = Document(
        filename=safe_name,
        file_type=file_ext,
        file_size=file_size,
        filepath=file_path
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)
    
    # Process text & generate embeddings
    chunk_count, used_fallback = await rag_service.process_and_index_document(db, doc)
    warning = (
        f"Ollama embedding model '{settings.EMBEDDING_MODEL}' unavailable; using keyword fallback."
        if used_fallback
        else None
    )

    return {
        "message": "Document uploaded and indexed successfully",
        "embedding_model": settings.EMBEDDING_MODEL,
        "used_fallback": used_fallback,
        "warning": warning,
        "document": {
            "id": doc.id,
            "filename": doc.filename,
            "chunk_count": chunk_count,
            "file_size": file_size
        }
    }

@router.post("/reindex")
async def reindex_vault(db: AsyncSession = Depends(get_db)):
    try:
        doc_count, used_fallback = await rag_service.reindex_all_documents(db)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    return {
        "reindexed_documents": doc_count,
        "embedding_model": settings.EMBEDDING_MODEL,
        "used_fallback": used_fallback,
        "warning": None,
    }

@router.post("/search")
async def search_vault(
    payload: Dict[str, Any],
    db: AsyncSession = Depends(get_db)
):
    query = payload.get("query", "")
    top_k = payload.get("top_k", 4)
    if not query:
        return {"results": [], "used_fallback": False, "warning": None}
    results, used_fallback, has_mismatch = await rag_service.search_relevant_chunks_with_status(db, query, top_k=top_k)
    warnings = []
    if used_fallback:
        warnings.append(f"Ollama embedding model '{settings.EMBEDDING_MODEL}' unavailable; results use keyword fallback.")
    if has_mismatch:
        warnings.append("Some documents use older embedding dimensions; click 'Re-index All' to update them.")
    return {
        "results": results,
        "embedding_model": settings.EMBEDDING_MODEL,
        "used_fallback": used_fallback,
        "warning": " ".join(warnings) if warnings else None,
    }

@router.delete("/documents/{doc_id}")
async def delete_document(doc_id: str, db: AsyncSession = Depends(get_db)):
    doc = await db.get(Document, doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
        
    if os.path.exists(doc.filepath): # pyright: ignore[reportArgumentType]
        try:
            os.remove(doc.filepath) # pyright: ignore[reportArgumentType]
        except Exception:
            pass
            
    await db.delete(doc)
    await db.commit()
    return {"message": "Document deleted"}
