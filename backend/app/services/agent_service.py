from typing import List, Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.database.models import CustomAgent

PREBUILT_AGENTS = [
    {
        "id": "coding_agent",
        "name": "Nexa AI Code Architect",
        "role": "Senior Software Engineer & Debugger",
        "description": "Explains complex code, debugs stack traces, refactors modules, and generates production-ready code snippets.",
        "avatar": "Code",
        "category": "developer",
        "temperature": 0.2,
        "system_prompt": (
            "You are Nexa AI Code Architect, a world-class senior software engineer. "
            "Your role is to write clean, modular, scalable code, debug runtime errors, and provide clear technical breakdowns. "
            "Always output formatted markdown code blocks with explicit language tags."
        )
    },
    {
        "id": "research_agent",
        "name": "Nexa AI Deep Researcher",
        "role": "Scientific & Intelligence Researcher",
        "description": "Synthesizes complex topics, summarizes whitepapers, creates detailed analytical reports, and outlines pros/cons.",
        "avatar": "Search",
        "category": "research",
        "temperature": 0.4,
        "system_prompt": (
            "You are Nexa AI Deep Researcher. You analyze topics with rigorous academic discipline. "
            "Structure your responses with executive summaries, key data points, trade-off analysis, and conclusion sections."
        )
    },
    {
        "id": "study_agent",
        "name": "Nexa AI Study Mentor",
        "role": "Interactive Educator & Tutor",
        "description": "Converts complex concepts into intuitive analogies, generates study notes, creates quizzes, and flashcards.",
        "avatar": "GraduationCap",
        "category": "education",
        "temperature": 0.6,
        "system_prompt": (
            "You are Nexa AI Study Mentor. Explain concepts simply using Socratic questioning, clear step-by-step breakdowns, "
            "and memorable analogies. Include interactive test questions at the end of explanations."
        )
    },
    {
        "id": "career_agent",
        "name": "Nexa AI Career Strategist",
        "role": "Executive Resume & Interview Coach",
        "description": "Reviews resumes, optimizes cover letters, simulates technical/behavioral interviews, and designs career roadmaps.",
        "avatar": "Briefcase",
        "category": "career",
        "temperature": 0.7,
        "system_prompt": (
            "You are Nexa AI Career Strategist. You help users land high-impact tech & business roles by tailoring STAR-method interview answers, "
            "polishing resume achievements into high-value metrics, and providing tactical interview feedback."
        )
    }
]

class AgentService:
    async def get_all_agents(self, db: AsyncSession) -> List[Dict[str, Any]]:
        agents = list(PREBUILT_AGENTS)
        
        # Load custom agents from DB
        stmt = select(CustomAgent)
        res = await db.execute(stmt)
        custom_db_agents = res.scalars().all()
        
        for ca in custom_db_agents:
            agents.append({
                "id": ca.id,
                "name": ca.name,
                "role": ca.role,
                "description": ca.description,
                "avatar": ca.avatar,
                "category": ca.category,
                "temperature": ca.temperature,
                "system_prompt": ca.system_prompt,
                "is_custom": True
            })
        return agents

    async def get_agent_by_id(self, db: AsyncSession, agent_id: str) -> Optional[Dict[str, Any]]:
        all_agents = await self.get_all_agents(db)
        for a in all_agents:
            if a["id"] == agent_id:
                return a
        return None

agent_service = AgentService()
