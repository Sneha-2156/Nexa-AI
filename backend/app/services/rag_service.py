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

    async def process_and_index_document(self, db: AsyncSession, document: Document) -> Tuple[int, bool]:
        raw_text = await self.extract_text_from_file(document.filepath, document.file_type)
        chunks = self.chunk_text(raw_text)

        used_fallback = False
        for idx, chunk_str in enumerate(chunks):
            emb, is_fb = await ollama_service.generate_embedding_with_status("search_document: " + chunk_str)
            if is_fb:
                used_fallback = True
            chunk_obj = DocumentChunk(
                document_id=document.id,
                chunk_index=idx,
                content=chunk_str,
                embedding=emb
            )
            db.add(chunk_obj)

        document.chunk_count = len(chunks)
        await db.commit()
        return len(chunks), used_fallback

    async def reindex_all_documents(self, db: AsyncSession) -> Tuple[int, bool]:
        _, probe_fallback = await ollama_service.generate_embedding_with_status("reindex healthcheck")
        if probe_fallback:
            raise RuntimeError(
                f"Cannot re-index while Ollama embedding model '{ollama_service.base_url}' / 'nomic-embed-text' is unavailable."
            )

        stmt = select(Document)
        res = await db.execute(stmt)
        docs = res.scalars().all()
        used_fallback = False

        for doc in docs:
            del_stmt = select(DocumentChunk).where(DocumentChunk.document_id == doc.id)
            del_res = await db.execute(del_stmt)
            for existing_chunk in del_res.scalars().all():
                await db.delete(existing_chunk)
            await db.flush()
            _, doc_fb = await self.process_and_index_document(db, doc)
            if doc_fb:
                used_fallback = True

        return len(docs), used_fallback

    async def search_relevant_chunks_with_status(
        self,
        db: AsyncSession,
        query: str,
        top_k: int = 4,
        min_score: float = 0.55,
    ) -> Tuple[List[Dict[str, Any]], bool, bool]:
        query_emb, used_fallback = await ollama_service.generate_embedding_with_status("search_query: " + query)

        # Fetch all chunks
        stmt = select(DocumentChunk, Document.filename).join(Document, DocumentChunk.document_id == Document.id)
        result = await db.execute(stmt)
        rows = result.all()

        cutoff = 0.15 if used_fallback else min_score
        scored_chunks = []
        has_dimension_mismatch = False
        for chunk, filename in rows:
            if chunk.embedding and len(chunk.embedding) == len(query_emb):
                score = cosine_similarity(query_emb, chunk.embedding)
            else:
                if chunk.embedding:
                    has_dimension_mismatch = True
                query_words = [w.lower() for w in query.split() if len(w) > 2]
                score = 0.55 if any(word in chunk.content.lower() for word in query_words) else 0.0

            if score >= cutoff:
                scored_chunks.append({
                    "chunk_id": chunk.id,
                    "document_id": chunk.document_id,
                    "filename": filename,
                    "content": chunk.content,
                    "score": round(score, 4)
                })

        scored_chunks.sort(key=lambda x: x["score"], reverse=True)
        return scored_chunks[:top_k], used_fallback, has_dimension_mismatch

    async def search_relevant_chunks(
        self,
        db: AsyncSession,
        query: str,
        top_k: int = 4
    ) -> List[Dict[str, Any]]:
        results, _, _ = await self.search_relevant_chunks_with_status(db, query, top_k=top_k)
        return results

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
