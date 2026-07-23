# 🌌 Nexora AI OS

<p align="center">
  <img src="assets/nexora-banner.png" alt="Nexora AI OS Banner"/>
</p>

<h3 align="center">
Your Private Local-First Artificial Intelligence Operating System
</h3>

<p align="center">
A next-generation AI workspace combining conversational intelligence,
personal memory, knowledge management, autonomous agents, and productivity tools —
running completely on your machine.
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

**Nexora AI OS** is a next-generation personal AI operating system that transforms your computer into a private intelligence platform.

Powered by local Large Language Models through **Ollama**, Nexora provides a ChatGPT/Claude-like experience while keeping your data completely private.

Nexora combines:

- 🧠 Personal AI Memory
- 📚 Knowledge Management
- 🤖 Autonomous AI Agents
- 💻 Coding Intelligence
- 🎓 Learning Assistant
- 🎙 Voice Interaction
- ⚡ AI Productivity Workspace

**Nexora is not just an AI chatbot.  
It is your personal AI operating system.**

---

# ✨ Features

## 💬 Intelligent Chat Engine

A modern AI conversation experience.

### Features

- Real-time streaming responses
- Multiple local model support
- Conversation history
- Chat organization
- Smart search
- Auto-generated titles
- Markdown support
- Code highlighting
- Chat export


### Supported Models

| Model | Purpose |
|---|---|
| Llama 3 | General Intelligence |
| Phi 3 | Lightweight AI |
| Mistral | Fast Responses |
| Qwen 2 | Coding & Knowledge |
| DeepSeek-R1 | Advanced Reasoning |

---

# 🧠 Personal Memory Engine

Nexora remembers what matters.

It can store:

- User preferences
- Learning goals
- Projects
- Important context
- Work patterns


## Memory Dashboard

Users can:

- View memories
- Edit information
- Delete memories
- Enable/disable memory
- Control privacy


Privacy Levels:

```
NORMAL
PRIVATE
SENSITIVE
```

---

# 📚 Knowledge Vault + RAG Engine

Turn your documents into an intelligent knowledge system.

## Supported Files

```
PDF
DOCX
TXT
CSV
Markdown
Source Code
```

## Processing Pipeline

```
Documents
     |
Text Extraction
     |
Smart Chunking
     |
Embeddings
     |
Vector Search
     |
AI Response
```

Features:

- Local document processing
- Semantic search
- Context retrieval
- Source citations
- Private knowledge assistant

---

# 🤖 AI Agent Hub

Specialized AI assistants for different tasks.


## 💻 Coding Agent

Your personal programming partner.

Capabilities:

- Generate code
- Debug errors
- Refactor applications
- Analyze repositories
- Suggest architecture


## 🎓 Study Mentor

Your AI learning companion.

Capabilities:

- Explain concepts
- Create notes
- Generate quizzes
- Build study plans


## 🔬 Research Agent

Your AI analyst.

Capabilities:

- Summaries
- Reports
- Comparisons
- Technical research


## 💼 Career Agent

Your professional assistant.

Capabilities:

- Resume optimization
- Interview preparation
- Career roadmap


## 🛠 Custom Agent Builder

Create your own AI agents.

Configuration:

```
Agent Name
Personality
Instructions
Tools
Memory Access
Capabilities
```

---

# ⚡ AI Productivity Workspace

A complete AI-powered workspace.

## 📝 AI Notes

Features:

- Markdown editor
- Summarization
- Rewrite assistant
- Knowledge linking


## ✍️ AI Writer

Generate:

- Emails
- Blogs
- Reports
- Documentation
- Essays


## 📌 AI Task Manager

AI-powered planning:

```
Idea
 ↓
Planning
 ↓
Execution
 ↓
Completed
```

---

# 🎙 Voice AI Assistant

Interact naturally with Nexora.

Features:

- Speech-to-text
- Text-to-speech
- Voice commands
- Audio visualization


Example:

```
"Nexora, explain my project files."
```

---

# 👨‍💻 Developer Studio

Built for developers.

## Repository Intelligence

Analyzes:

- Project structure
- Dependencies
- Architecture
- Code organization


## API Testing Workspace

Features:

- REST API testing
- Request builder
- Response viewer
- Debugging assistant

---

# 🏗 System Architecture

```
                 USER

                   |

           NEXORA FRONTEND

      React + TypeScript + Tailwind

                   |

              REST API + SSE

                   |

           FASTAPI BACKEND

     -----------------------------

     |            |              |

  Memory       RAG Engine    Ollama

  SQLite       Vector DB     Local LLM

     |            |              |

 Conversations Documents   Intelligence
```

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
- Llama
- Mistral
- Qwen
- DeepSeek
- Embedding Models

---

# 🔐 Privacy First Architecture

Nexora follows a local-first approach.

Your:

- Conversations
- Documents
- Memories
- Knowledge

stay on your machine.

No:

❌ Cloud dependency  
❌ External API requirement  
❌ Data collection  

Your computer becomes your AI server.

---

# ⚡ Installation

## Requirements

```
Python 3.10+
Node.js 18+
Ollama
8GB+ RAM Recommended
```

---

## Setup Ollama

```bash
ollama pull llama3
```

---

## Backend

```bash
cd backend

python -m venv venv

pip install -r requirements.txt

uvicorn app.main:app --reload
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

# 🐳 Docker Deployment

```bash
docker compose up --build
```

---

# 🛣 Roadmap

## Version 1.0

✅ AI Chat  
✅ Ollama Integration  
✅ Memory System  
✅ Knowledge Vault  


## Version 2.0

🚧 Desktop Application  
🚧 Voice Assistant  
🚧 Plugin System  
🚧 Advanced Agents  


## Version 3.0

🔮 Autonomous AI Workers  
🔮 AI Operating Environment  
🔮 Multi-device Intelligence  
🔮 Personal AI Ecosystem  

---

# 🤝 Contributing

Contributions are welcome.

Develop new agents, plugins, features, and improvements.

---

# 📜 License

MIT License

---

<div align="center">

# 🌌 Nexora AI OS

## Your Machine.
## Your Data.
## Your Intelligence.

**Welcome to the AI Operating System Era 🚀**

</div>
