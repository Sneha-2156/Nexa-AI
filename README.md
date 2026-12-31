# 🌌 Nexa AI 


<h3 align="center">
Your Private Local-First AI Workspace
</h3>

<p align="center">
A personal AI operating environment that runs completely on your machine.
Combining local AI chat, memory, document intelligence, AI agents,
and productivity tools into one powerful workspace.
</p>

<p align="center">

![Python](https://img.shields.io/badge/Python-3.10+-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-green)
![React](https://img.shields.io/badge/React-18-cyan)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Ollama](https://img.shields.io/badge/Ollama-Local%20AI-orange)
![License](https://img.shields.io/badge/License-MIT-purple)

</p>

---

# 🚀 Overview

**Nexa AI** is a local-first artificial intelligence platform designed to turn your computer into a private AI workspace.

It combines conversational AI, personal memory, document understanding, intelligent agents, and productivity features while keeping your data on your own device.

Powered by local Large Language Models through **Ollama**, Nexa AI provides an AI experience similar to modern AI assistants without requiring mandatory cloud services.

## Core Features

- 💬 AI Chat Assistant
- 🧠 Personal Memory System
- 📚 Knowledge Vault & RAG
- 🤖 AI Agent Framework
- 💻 Coding Assistant
- 🎓 Learning Assistant
- 🎙 Voice Assistant
- ⚡ Productivity Workspace

---

# ✨ Features

## 💬 AI Chat Engine

A modern conversational AI interface powered by local models.

### Features

- Real-time streaming responses
- Conversation history
- Multiple AI model support
- Markdown rendering
- Code highlighting
- Chat organization
- Search conversations
- Export chats


### Supported Models

| Model | Purpose |
|---|---|
| Llama 3 | General AI conversations |
| Phi 3 | Lightweight AI assistant |
| Mistral | Fast responses |
| Qwen | Coding and knowledge tasks |
| DeepSeek-R1 | Advanced reasoning |

---

# 🧠 Personal Memory Engine

Nexa AI includes a memory system that allows AI to remember useful context.

It can store:

- User preferences
- Learning goals
- Projects
- Important information
- Workflow patterns

### Features

- Local document processing
- Semantic search
- Knowledge retrieval
- Context-aware answers
- Private document assistant

---

# 🤖 AI Agent Hub

Specialized AI assistants for different tasks.

## 💻 Coding Agent

Capabilities:

- Generate code
- Debug applications
- Explain code
- Refactor projects
- Analyze repositories
- Suggest architecture


## 🎓 Learning Agent

Capabilities:

- Explain concepts
- Create summaries
- Generate quizzes
- Build study plans


## 🔬 Research Agent

Capabilities:

- Summaries
- Technical analysis
- Comparisons
- Report generation


## 💼 Career Agent

Capabilities:

- Resume improvement
- Interview preparation
- Career planning

---

# ⚡ AI Productivity Workspace

## 📝 AI Notes

Features:

- Markdown editor
- AI summarization
- Rewrite assistant
- Knowledge linking


## ✍️ AI Writer

Generate:

- Emails
- Documentation
- Reports
- Articles
- Essays

---

# 🎙 Voice Assistant

Interact naturally with Nexa AI.

Features:

- Speech-to-text
- Text-to-speech
- Voice commands
- Audio interaction

---

# 👨‍💻 Developer Studio

Built for developers.

## Repository Intelligence

Inspects workspace structure:

- File tree & extensions
- File and directory counts


## API Testing Workspace

Features:

- REST API testing
- Request builder
- Response viewer
- Debug assistance

---

# 🏗 Architecture

                 USER
                  |

      React + TypeScript Frontend

                  |

           FastAPI Backend

                  |

    --------------------------------

    |              |               |

 Memory        RAG Engine      Ollama

 SQLite        Vector DB      Local LLM

---

# 🧰 Technology Stack

## Frontend

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion


## Backend

- Python 3.10+
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic


## AI Layer

- Ollama
- Llama Models
- Mistral
- Qwen
- DeepSeek
- `nomic-embed-text` (Knowledge Vault Embeddings)

---

# 🔐 Privacy & Security

Nexa AI follows a local-first architecture:

- Conversations, documents, and memories stay on your machine (`127.0.0.1`).
- No mandatory cloud APIs or telemetry.
- Uploads are sanitized and capped at 20 MB.
- Developer tools restrict directory analysis to the workspace root and block SSRF to private/local IPs.
- See [SECURITY.md](SECURITY.md) for full details.

---

# 📂 Project Structure

```text
Nexa-AI/
├── backend/            # FastAPI backend, SQLAlchemy models, RAG & Ollama services
├── frontend/           # React + TypeScript + Vite + Tailwind UI (Dark & Light themes)
├── electron/           # Electron desktop shell, preload IPC, splash screen
├── docker/             # Backend & Frontend/Nginx Dockerfiles
├── docker-compose.yml  # Localhost-bound Docker Compose stack
├── package.json        # Electron scripts & electron-builder config
├── LICENSE             # MIT License
└── SECURITY.md         # Security policy
```

---

# 🚀 Quick Start

## 1. Prerequisites

- **Python 3.10+**
- **Node.js 18+**
- **Ollama** installed and running:

```bash
ollama serve
ollama pull llama3
ollama pull nomic-embed-text   # Recommended for Knowledge Vault RAG embeddings
```

## 2. Run Locally (Electron Desktop App)

```bash
# Backend
python -m venv .venv
# Windows: .venv\Scripts\activate   |   macOS/Linux: source .venv/bin/activate
pip install -r backend/requirements.txt
cd backend && uvicorn app.main:app --host 127.0.0.1 --port 8000

# Frontend & Electron (from project root in a second terminal)
npm install
cd frontend && npm install && cd ..
npm run electron:dev
```

## 3. Run with Docker

```bash
docker compose up --build
```

Services bind strictly to localhost:
- Frontend: `http://127.0.0.1:3000`
- Backend API & Docs: `http://127.0.0.1:8000/docs`

## 4. Run Tests

```bash
cd backend
pytest tests/test_api.py -v
```

---

# 🛣 Roadmap

## Version 1.0 — Foundation

✅ AI Chat Assistant  
✅ Ollama Local LLM Integration  
✅ Conversation History  
✅ Personal Memory System  
✅ Document Processing & Knowledge Vault (`nomic-embed-text` + Re-index)  
✅ Dark Cosmic Glass & Light Theme  

## Version 2.0 — Expansion

🚧 Experimental Electron Desktop Application & Voice Mode  
🚧 Bundled Python Runtime for Standalone Desktop Installer  
🚧 Plugin System  
🚧 Advanced AI Agents  
🚧 Better Automation Workflows  

## Version 3.0 — Future Vision

🔮 Autonomous AI Workers  
🔮 Multi-device Intelligence  
🔮 Personal AI Ecosystem  
🔮 AI Automation Framework  
🔮 Advanced Agent Collaboration  

---

# 🤝 Contributing

Contributions are welcome!

You can help improve Nexa AI by:

- Building new AI agents
- Improving UI/UX
- Adding new integrations
- Optimizing performance
- Fixing bugs
- Suggesting new features
- Improving documentation

---

# 📜 License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for details.


---

<div align="center">

**Building the future of personal AI 🚀**

</div>
