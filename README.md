# 🌌 Nexora AI OS - Advanced Local-First AI Operating System

[![Python Version](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104%2B-green.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-cyan.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![Ollama](https://img.shields.io/badge/Ollama-Local_LLM-orange.svg)](https://ollama.com/)
[![License](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)

> **Nexora** is a next-generation personal AI Operating System designed to run completely on your local machine. Powered by Ollama local LLMs (Llama 3, Phi 3, Mistral, Qwen 2, DeepSeek-R1), Nexora provides a premium ChatGPT/Claude/Perplexity-grade workspace while guaranteeing **100% data privacy and zero cloud API leaks**.

---

## 🌟 Key Features

### 1. 💬 Intelligent Chat Engine
- **ChatGPT-Style Streaming**: Token-by-token real-time streaming responses via Server-Sent Events (SSE).
- **Multi-Model Selector**: Dynamically detect and switch between locally pulled Ollama models (`llama3`, `phi3`, `mistral`, `qwen2`, `deepseek-r1`).
- **Conversation Management**: Organize chats with folders, pin important conversations, search history, and auto-generate titles.
- **Export & Branching**: Export conversations instantly as clean Markdown (`.md`) or structured JSON.

### 2. 🧠 Personal Memory Engine
- **Persistent Long-Term Memory**: Automatically extracts and retains user facts, goals, and preferences across sessions.
- **Memory Dashboard**: View, edit, toggle active status, or delete stored memories.
- **Privacy Controls**: Granular privacy levels (`normal`, `private`, `sensitive`) ensuring total user control over persistent context.

### 3. 📚 Knowledge Vault + RAG System
- **Multi-Format Ingestion**: Upload PDF, DOCX, TXT, CSV, and code files directly into your local vault.
- **Vector Embedding Search**: Auto-chunking and vector embedding generation for semantic top-k similarity search.
- **Inline Source Citations**: AI responses cite exact document source numbers and text snippets retrieved from your vault.

### 4. 🤖 Specialized AI Agents Hub
- **Pre-Built Agents**:
  - 💻 **Coding Agent**: Debugs stack traces, refactors code, generates production projects.
  - 🔬 **Research Agent**: Synthesizes whitepapers, creates detailed analytical reports.
  - 🎓 **Study Mentor**: Explains complex concepts with Socratic analogies and flashcards.
  - 💼 **Career Strategist**: Resume optimizer and STAR-method interview coach.
- **Custom Agent Architect**: Build and save custom agents with bespoke system prompts and temperature settings.

### 5. 💼 AI Productivity Workspace
- **AI Notes**: Rich Markdown notes editor with AI summarize/expand capabilities.
- **AI Writer**: Template-driven draft generator for Emails, Blog Posts, Essays, and Cover Letters.
- **Code Sandbox**: Captive local Python snippet runner with live output console and error inspector.
- **Task Kanban**: Interactive task board with AI task breakdown.

### 6. 🎙️ Hands-Free Voice Assistant
- **Speech-to-Text & Text-to-Speech**: Full browser-native Web Speech API integration.
- **Interactive Visualizer**: Glowing voice modal with real-time mic listening and audio response playback.

### 7. 🛠️ Developer Studio Mode
- **Repo Structural Analyzer**: Scans local directory file trees, file extensions, and module counts.
- **API Proxy Tester**: Postman-style endpoint runner for local and external REST APIs.

---

## 📐 System Architecture

```
                      +----------------------------------+
                      |         NEXORA FRONTEND          |
                      |   React 18 + Vite + TypeScript   |
                      |   Tailwind CSS + Framer Motion   |
                      +----------------+-----------------+
                                       |
                             REST / SSE (Port 8000)
                                       v
                      +----------------------------------+
                      |          FASTAPI BACKEND         |
                      |   Async API Routers + Services   |
                      +-------+------------------+-------+
                              |                  |
               SQLite Database|                  |Ollama REST API
               (SQLAlchemy)   |                  |(Port 11434)
                              v                  v
                      +---------------+  +---------------+
                      |   nexora.db   |  | LOCAL OLLAMA  |
                      | (Memories,    |  | (Llama 3,     |
                      |  Docs, Chunks,|  |  Phi 3,       |
                      |  Convs)       |  |  Mistral)     |
                      +---------------+  +---------------+
```

---

## ⚡ Quick Start Guide

### Prerequisites
1. **Python 3.10+**
2. **Node.js 18+** & `npm`
3. **Ollama** installed from [ollama.com](https://ollama.com/)

---

### Step 1: Install & Launch Ollama Models

```bash
# Pull your preferred local model
ollama pull llama3
```

---

### Step 2: Start Backend Server

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/script/activate   # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Launch FastAPI backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Backend OpenAPI Swagger Docs will be live at `http://localhost:8000/docs`.

---

### Step 3: Start Frontend Client

```bash
cd frontend

# Install Node dependencies
npm install

# Start Vite dev server
npm run dev
```

Frontend application will open at `http://localhost:3000`.

---

## 🐳 Docker Deployment

You can run Nexora using Docker Compose:

```bash
# Build and start all services
docker-compose up --build
```

---

## 🧪 Running Unit Tests

```bash
cd backend
pytest
```

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.
