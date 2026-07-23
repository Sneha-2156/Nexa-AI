import os
import math
import csv
from typing import List, Dict, Any, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.database.models import Document, DocumentChunk
from app.services.ollama_service import ollama_service

def cosine_similarity(v1: List[float], v2: List[float]) -> float:
    if not v1 or not v2 or len(v1) != len(v2):
        return 0.0
    dot = sum(a * b for a, b in zip(v1, v2))
    mag1 = math.sqrt(sum(a * a for a in v1))
    mag2 = math.sqrt(sum(b * b for b in v2))
    if mag1 == 0 or mag2 == 0:
        return 0.0
    return dot / (mag1 * mag2)

class RAGService:
    def chunk_text(self, text: str, chunk_size: int = 500, overlap: int = 100) -> List[str]:
        text = text.strip()
        if not text:
            return []
        
        chunks = []
        start = 0
        text_len = len(text)
        
        while start < text_len:
            end = start + chunk_size
            chunk = text[start:end]
            chunks.append(chunk)
            start += chunk_size - overlap
            if start >= text_len:
                break
        return chunks

    async def extract_text_from_file(self, filepath: str, file_type: str) -> str:
        text = ""
        ext = file_type.lower()
        
        if "pdf" in ext:
            try:
                import pypdf
                reader = pypdf.PdfReader(filepath)
                for page in reader.pages:
                    extracted = page.extract_text()
                    if extracted:
                        text += extracted + "\n"
            except Exception as e:
                text = f"[PDF Parsing Error: {str(e)}]"
        elif "docx" in ext or "doc" in ext:
            try:
                import docx
                doc = docx.Document(filepath)
                text = "\n".join([p.text for p in doc.paragraphs if p.text])
            except Exception as e:
                text = f"[DOCX Parsing Error: {str(e)}]"
        elif "csv" in ext:
            try:
                with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
                    reader = csv.reader(f)
                    rows = [", ".join(row) for row in reader]
                    text = "\n".join(rows)
            except Exception as e:
                text = f"[CSV Parsing Error: {str(e)}]"
        else:
            # Standard text / code files
            try:
                with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
                    text = f.read()
            except Exception as e:
                text = f"[Text Parsing Error: {str(e)}]"
                
        return text

    async def process_and_index_document(self, db: AsyncSession, document: Document) -> int:
        raw_text = await self.extract_text_from_file(document.filepath, document.file_type)
        chunks = self.chunk_text(raw_text)
        
        chunk_objects = []
        for idx, chunk_str in enumerate(chunks):
            emb = await ollama_service.generate_embedding(chunk_str)
            chunk_obj = DocumentChunk(
                document_id=document.id,
                chunk_index=idx,
                content=chunk_str,
                embedding=emb
            )
            db.add(chunk_obj)
            chunk_objects.append(chunk_obj)
            
        document.chunk_count = len(chunks)
        await db.commit()
        return len(chunks)

    async def search_relevant_chunks(
        self,
        db: AsyncSession,
        query: str,
        top_k: int = 4
    ) -> List[Dict[str, Any]]:
        query_emb = await ollama_service.generate_embedding(query)
        
        # Fetch all chunks
        stmt = select(DocumentChunk, Document.filename).join(Document, DocumentChunk.document_id == Document.id)
        result = await db.execute(stmt)
        rows = result.all()
        
        scored_chunks = []
        for chunk, filename in rows:
            if chunk.embedding:
                score = cosine_similarity(query_emb, chunk.embedding)
            else:
                # String matching fallback boost
                score = 0.5 if any(word.lower() in chunk.content.lower() for word in query.split()) else 0.1
            
            scored_chunks.append({
                "chunk_id": chunk.id,
                "document_id": chunk.document_id,
                "filename": filename,
                "content": chunk.content,
                "score": round(score, 4)
            })
            
        scored_chunks.sort(key=lambda x: x["score"], reverse=True)
        return scored_chunks[:top_k]

    def build_rag_prompt(self, query: str, chunks: List[Dict[str, Any]]) -> Tuple[str, List[Dict[str, Any]]]:
        if not chunks:
            return query, []
        
        sources = []
        context_blocks = []
        for i, c in enumerate(chunks):
            context_blocks.append(f"[Source {i+1}: {c['filename']}]\n{c['content']}")
            sources.append({
                "source_id": i+1,
                "filename": c["filename"],
                "text": c["content"][:150] + "...",
                "score": c["score"]
            })
            
        context_str = "\n\n".join(context_blocks)
        augmented_prompt = (
            f"Use the following retrieved document contexts to answer the question.\n"
            f"Always cite the source number (e.g. [Source 1]) when referencing details.\n\n"
            f"--- DOCUMENT CONTEXT ---\n{context_str}\n------------------------\n\n"
            f"USER QUESTION: {query}"
        )
        return augmented_prompt, sources

rag_service = RAGService()
