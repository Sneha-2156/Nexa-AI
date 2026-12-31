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
        # Quick rule-based fact detection
        patterns = [
            (r"my name is ([A-Za-z0-9_ ]+)", "preference", "User's name is {0}"),
            (r"i (?:like|love|prefer) ([A-Za-z0-9_ ]+)", "preference", "User prefers {0}"),
            (r"i am (?:a|an) ([A-Za-z0-9_ ]+)", "fact", "User is a {0}"),
            (r"i work (?:as|at) ([A-Za-z0-9_ ]+)", "fact", "User works at/as {0}"),
            (r"my goal is to ([A-Za-z0-9_ ]+)", "goal", "User's goal: {0}")
        ]
        
        lower_msg = user_message.lower()
        for pattern, cat, template in patterns:
            match = re.search(pattern, lower_msg)
            if match:
                extracted_val = match.group(1).strip()
                if len(extracted_val) > 2:
                    fact_str = template.format(extracted_val)
                    # Check if already exists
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
