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
        # Clause-aware rule-based fact detection
        patterns = [
            (r"\bmy name is ([a-z0-9_ ]+?)(?=\s*(?:,|;|\.|!|\?|\band\b|\bbut\b|\bso\b|\bbecause\b|$))", "preference", "User's name is {0}"),
            (r"\bi (?:like|love|prefer) ([a-z0-9_ ]+?)(?=\s*(?:,|;|\.|!|\?|\band\b|\bbut\b|\bso\b|\bbecause\b|$))", "preference", "User prefers {0}"),
            (r"\bi am (?:a|an) ([a-z0-9_ ]+?)(?=\s*(?:,|;|\.|!|\?|\band\b|\bbut\b|\bso\b|\bbecause\b|$))", "fact", "User is a {0}"),
            (r"\bi work (?:as|at) ([a-z0-9_ ]+?)(?=\s*(?:,|;|\.|!|\?|\band\b|\bbut\b|\bso\b|\bbecause\b|$))", "fact", "User works at/as {0}"),
            (r"\bmy goal is to ([a-z0-9_ ]+?)(?=\s*(?:,|;|\.|!|\?|\band\b|\bbut\b|\bso\b|\bbecause\b|$))", "goal", "User's goal: {0}")
        ]

        lower_msg = user_message.lower()
        for pattern, cat, template in patterns:
            for match in re.finditer(pattern, lower_msg):
                extracted_val = match.group(1).strip()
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
