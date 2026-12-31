import re
from typing import List, Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.database.models import MemoryItem

class MemoryService:
    async def get_active_memories(self, db: AsyncSession, include_private: bool = False) -> List[MemoryItem]:
        stmt = select(MemoryItem).where(MemoryItem.is_active == True)
        if not include_private:
            stmt = stmt.where(MemoryItem.privacy_level == "normal")
        stmt = stmt.order_by(MemoryItem.created_at.desc())
        result = await db.execute(stmt)
        return result.scalars().all()

    async def add_memory(
        self,
        db: AsyncSession,
        content: str,
        category: str = "general",
        privacy_level: str = "normal",
        source_conversation_id: Optional[str] = None
    ) -> MemoryItem:
        memory = MemoryItem(
            content=content.strip(),
            category=category,
            privacy_level=privacy_level,
            source_conversation_id=source_conversation_id
        )
        db.add(memory)
        await db.commit()
        await db.refresh(memory)
        return memory

    async def extract_and_store_facts(self, db: AsyncSession, user_message: str, conversation_id: str):
        # Save only when the user explicitly asks to remember something (not questions like "Do you remember my name?")
        patterns = [(r"(?:^|[.!;]\s+)(?:please\s+)?remember(?:\s+that|\s*:)?\s+((?:[^.?!]|[.?!](?=\S))+)", "fact", "{0}")]

        for pattern, cat, template in patterns:
            for match in re.finditer(pattern, user_message, flags=re.IGNORECASE):
                extracted_val = match.group(1).strip().rstrip(".")
                if len(extracted_val) > 1:
                    fact_str = template.format(extracted_val)
                    stmt = select(MemoryItem).where(MemoryItem.content == fact_str)
                    res = await db.execute(stmt)
                    if not res.scalars().first():
                        await self.add_memory(db, fact_str, category=cat, source_conversation_id=conversation_id)

    def build_memory_system_context(self, memories: List[MemoryItem]) -> str:
        if not memories:
            return ""
        
        memory_lines = [f"- {m.content} ({m.category})" for m in memories]
        memory_block = "\n".join(memory_lines)
        return (
            f"\n\n[PERSISTENT LONG-TERM USER MEMORY]\n"
            f"You remember the following key facts about the user:\n"
            f"{memory_block}\n"
            f"Use this memory naturally when relevant without being intrusive.\n"
        )

memory_service = MemoryService()
