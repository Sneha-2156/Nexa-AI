import sys
import io
import contextlib
from typing import Dict, Any, List

class WorkspaceService:
    def execute_python_code(self, code: str) -> Dict[str, Any]:
        """Safely executes Python code snippets in a local captive environment."""
        stdout_capture = io.StringIO()
        stderr_capture = io.StringIO()
        
        allowed_globals = {
            "abs": abs, "all": all, "any": any, "bin": bin, "bool": bool,
            "dict": dict, "enumerate": enumerate, "float": float, "format": format,
            "int": int, "len": len, "list": list, "map": map, "max": max, "min": min,
            "print": print, "range": range, "round": round, "set": set, "str": str,
            "sum": sum, "tuple": tuple, "zip": zip
        }
        
        try:
            with contextlib.redirect_stdout(stdout_capture), contextlib.redirect_stderr(stderr_capture):
                exec(code, allowed_globals, {})
            output = stdout_capture.getvalue()
            errors = stderr_capture.getvalue()
            return {
                "success": True,
                "stdout": output if output else "(No output printed)",
                "stderr": errors
            }
        except Exception as e:
            return {
                "success": False,
                "stdout": stdout_capture.getvalue(),
                "stderr": f"{type(e).__name__}: {str(e)}"
            }

    def generate_writer_prompt(self, template_type: str, topic: str, tone: str) -> str:
        templates = {
            "email": f"Write a professional email regarding '{topic}' in a {tone} tone.",
            "blog": f"Write an engaging, SEO-optimized blog post titled '{topic}' in a {tone} tone with clear headings.",
            "essay": f"Write a structured argumentative essay on '{topic}' in an academic {tone} tone.",
            "cover_letter": f"Write a compelling cover letter for the role/topic of '{topic}' in a confident {tone} tone."
        }
        return templates.get(template_type, f"Write about '{topic}' in a {tone} tone.")

workspace_service = WorkspaceService()
