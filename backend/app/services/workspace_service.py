class WorkspaceService:
    def generate_writer_prompt(self, template_type: str, topic: str, tone: str) -> str:
        templates = {
            "email": f"Write a professional email regarding '{topic}' in a {tone} tone.",
            "blog": f"Write an engaging, SEO-optimized blog post titled '{topic}' in a {tone} tone with clear headings.",
            "essay": f"Write a structured argumentative essay on '{topic}' in an academic {tone} tone.",
            "cover_letter": f"Write a compelling cover letter for the role/topic of '{topic}' in a confident {tone} tone."
        }
        return templates.get(template_type, f"Write about '{topic}' in a {tone} tone.")

workspace_service = WorkspaceService()
