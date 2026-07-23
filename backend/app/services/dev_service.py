import os
import httpx
from typing import Dict, Any, List

class DevService:
    async def analyze_directory(self, path: str) -> Dict[str, Any]:
        if not os.path.exists(path):
            return {"error": f"Path '{path}' does not exist"}
        
        file_tree = []
        total_files = 0
        total_dirs = 0
        
        for root, dirs, files in os.walk(path):
            # Skip hidden folders & node_modules / venv
            dirs[:] = [d for d in dirs if not d.startswith('.') and d not in ['node_modules', '__pycache__', 'venv']]
            rel_root = os.path.relpath(root, path)
            
            for file in files[:50]: # Cap file listings per folder
                total_files += 1
                file_tree.append({
                    "path": os.path.join(rel_root, file) if rel_root != '.' else file,
                    "name": file,
                    "extension": os.path.splitext(file)[1]
                })
            total_dirs += len(dirs)
            
        return {
            "root_path": path,
            "total_files": total_files,
            "total_directories": total_dirs,
            "sample_tree": file_tree[:100]
        }

    async def execute_api_request(
        self,
        url: str,
        method: str = "GET",
        headers: Dict[str, str] = None,
        body: Dict[str, Any] = None
    ) -> Dict[str, Any]:
        headers = headers or {}
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.request(
                    method=method.upper(),
                    url=url,
                    headers=headers,
                    json=body if method.upper() in ["POST", "PUT", "PATCH"] else None
                )
                
                try:
                    res_body = res.json()
                except Exception:
                    res_body = res.text
                    
                return {
                    "status_code": res.status_code,
                    "headers": dict(res.headers),
                    "body": res_body,
                    "is_success": res.is_success
                }
        except Exception as e:
            return {
                "status_code": 500,
                "error": str(e),
                "is_success": False
            }

dev_service = DevService()
