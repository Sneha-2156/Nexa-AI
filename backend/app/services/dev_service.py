import os
import socket
import ipaddress
from urllib.parse import urlparse
import httpx
from typing import Dict, Any
from app.core.config import settings


def _is_disallowed_ip(ip_str: str) -> bool:
    ip = ipaddress.ip_address(ip_str)
    return (
        ip.is_private
        or ip.is_loopback
        or ip.is_link_local
        or ip.is_multicast
        or ip.is_reserved
        or ip.is_unspecified
    )


def _validate_external_url(url: str) -> str:
    parsed = urlparse(url.strip())
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("Only valid http:// or https:// URLs are allowed")

    hostname = parsed.hostname.lower()
    if hostname in ("localhost",) or hostname.endswith(".local"):
        raise ValueError("Requests to localhost or local network hosts are blocked")

    try:
        addr_info = socket.getaddrinfo(hostname, parsed.port or (443 if parsed.scheme == "https" else 80))
    except socket.gaierror as exc:
        raise ValueError(f"Could not resolve host '{hostname}'") from exc

    for _, _, _, _, sockaddr in addr_info:
        ip_str = sockaddr[0]
        if _is_disallowed_ip(ip_str):
            raise ValueError("Requests to private, loopback, or link-local IP addresses are blocked")

    return url.strip()


class DevService:
    async def analyze_directory(self, path: str) -> Dict[str, Any]:
        workspace_root = os.path.realpath(settings.WORKSPACE_DIR)
        candidate = path if os.path.isabs(path) else os.path.join(workspace_root, path)
        target_path = os.path.realpath(candidate)

        if target_path != workspace_root and not target_path.startswith(workspace_root + os.sep):
            raise PermissionError("Access denied: path is outside the allowed workspace directory")

        if not os.path.exists(target_path):
            return {"error": f"Path '{path}' does not exist"}

        file_tree = []
        total_files = 0
        total_dirs = 0

        for root, dirs, files in os.walk(target_path):
            dirs[:] = [d for d in dirs if not d.startswith('.') and d not in ['node_modules', '__pycache__', 'venv']]
            rel_root = os.path.relpath(root, target_path)

            for file in files[:50]:
                total_files += 1
                file_tree.append({
                    "path": os.path.join(rel_root, file) if rel_root != '.' else file,
                    "name": file,
                    "extension": os.path.splitext(file)[1]
                })
            total_dirs += len(dirs)

        return {
            "root_path": target_path,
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
        validated_url = _validate_external_url(url)
        try:
            async with httpx.AsyncClient(timeout=10.0, follow_redirects=False) as client:
                res = await client.request(
                    method=method.upper(),
                    url=validated_url,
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
