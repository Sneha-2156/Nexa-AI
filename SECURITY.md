# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Security Architecture

- Nexa AI runs locally on `127.0.0.1` (FastAPI backend + Ollama).
- Uploaded documents are sanitized to their basename and size-capped at 20 MB.
- Developer tools restrict repository analysis to `WORKSPACE_DIR` and block SSRF to localhost, private, or link-local IP addresses.
- Server-side code execution (`/run-code`) is disabled.

## Reporting a Vulnerability

Please report security issues privately by opening a security advisory on the repository (`https://github.com/Sneha-2156/Nexa-AI/security/advisories`) or contacting the maintainers directly before public disclosure.
