import { Conversation, Folder, MemoryItem, DocumentItem, AgentItem, NoteItem, TaskItem, ModelInfo } from '../types';

export function getApiBase(): string {
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return 'http://127.0.0.1:8000/api/v1';
  }
  return '/api/v1';
}

const API_BASE = getApiBase();

async function handleJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const err = await res.json();
      if (err?.detail) detail = err.detail;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(detail);
  }
  return res.json();
}

export const api = {
  // Models
  async getModels(): Promise<{ is_ollama_online: boolean; ollama_url?: string; models: ModelInfo[] }> {
    const res = await fetch(`${API_BASE}/models/`);
    return handleJson(res);
  },

  async setOllamaUrl(ollama_url: string): Promise<{ ollama_url: string; is_ollama_online: boolean }> {
    const res = await fetch(`${API_BASE}/models/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ollama_url }),
    });
    return handleJson(res);
  },

  // Conversations
  async getConversations(): Promise<Conversation[]> {
    const res = await fetch(`${API_BASE}/chat/conversations`);
    return res.json();
  },

  async createConversation(title?: string, model?: string, folder_id?: string): Promise<Conversation> {
    const res = await fetch(`${API_BASE}/chat/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: title || 'New Conversation', model: model || 'llama3', folder_id }),
    });
    return res.json();
  },

  async getConversation(id: string): Promise<any> {
    const res = await fetch(`${API_BASE}/chat/conversations/${id}`);
    return res.json();
  },

  async updateConversation(id: string, updates: Partial<Conversation>): Promise<any> {
    const res = await fetch(`${API_BASE}/chat/conversations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return res.json();
  },

  async deleteConversation(id: string): Promise<any> {
    const res = await fetch(`${API_BASE}/chat/conversations/${id}`, {
      method: 'DELETE',
    });
    return res.json();
  },

  // Folders
  async getFolders(): Promise<Folder[]> {
    const res = await fetch(`${API_BASE}/chat/folders`);
    return res.json();
  },

  async createFolder(name: string, color?: string): Promise<Folder> {
    const res = await fetch(`${API_BASE}/chat/folders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, color: color || '#6366f1' }),
    });
    return res.json();
  },

  // Knowledge Vault
  async getDocuments(): Promise<DocumentItem[]> {
    const res = await fetch(`${API_BASE}/knowledge/documents`);
    return res.json();
  },

  async uploadDocument(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/knowledge/upload`, {
      method: 'POST',
      body: formData,
    });
    return res.json();
  },

  async searchVault(query: string): Promise<{ results: any[]; warning?: string | null; used_fallback?: boolean; embedding_model?: string }> {
    const res = await fetch(`${API_BASE}/knowledge/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, top_k: 4 }),
    });
    return handleJson(res);
  },

  async reindexVault(): Promise<{ reindexed_documents: number; warning?: string | null; used_fallback?: boolean; embedding_model?: string }> {
    const res = await fetch(`${API_BASE}/knowledge/reindex`, {
      method: 'POST',
    });
    return handleJson(res);
  },

  async deleteDocument(id: string): Promise<any> {
    const res = await fetch(`${API_BASE}/knowledge/documents/${id}`, {
      method: 'DELETE',
    });
    return res.json();
  },

  // Personal Memory
  async getMemories(): Promise<MemoryItem[]> {
    const res = await fetch(`${API_BASE}/memory/`);
    return res.json();
  },

  async createMemory(content: string, category: string = 'general', privacy_level: string = 'normal'): Promise<MemoryItem> {
    const res = await fetch(`${API_BASE}/memory/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, category, privacy_level }),
    });
    return res.json();
  },

  async updateMemory(id: string, updates: Partial<MemoryItem>): Promise<MemoryItem> {
    const res = await fetch(`${API_BASE}/memory/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return res.json();
  },

  async deleteMemory(id: string): Promise<any> {
    const res = await fetch(`${API_BASE}/memory/${id}`, {
      method: 'DELETE',
    });
    return res.json();
  },

  // AI Agents
  async getAgents(): Promise<AgentItem[]> {
    const res = await fetch(`${API_BASE}/agents/`);
    return res.json();
  },

  async createCustomAgent(agent: Partial<AgentItem>): Promise<AgentItem> {
    const res = await fetch(`${API_BASE}/agents/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(agent),
    });
    return res.json();
  },

  // Workspace
  async getNotes(): Promise<NoteItem[]> {
    const res = await fetch(`${API_BASE}/workspace/notes`);
    return res.json();
  },

  async createNote(title: string, content: string): Promise<NoteItem> {
    const res = await fetch(`${API_BASE}/workspace/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, content }),
    });
    return res.json();
  },

  async updateNote(id: string, updates: Partial<NoteItem>): Promise<NoteItem> {
    const res = await fetch(`${API_BASE}/workspace/notes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return res.json();
  },

  async deleteNote(id: string): Promise<any> {
    const res = await fetch(`${API_BASE}/workspace/notes/${id}`, {
      method: 'DELETE',
    });
    return res.json();
  },

  async getTasks(): Promise<TaskItem[]> {
    const res = await fetch(`${API_BASE}/workspace/tasks`);
    return res.json();
  },

  async createTask(task: Partial<TaskItem>): Promise<TaskItem> {
    const res = await fetch(`${API_BASE}/workspace/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    return res.json();
  },

  async updateTask(id: string, updates: Partial<TaskItem>): Promise<TaskItem> {
    const res = await fetch(`${API_BASE}/workspace/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return res.json();
  },

  async deleteTask(id: string): Promise<any> {
    const res = await fetch(`${API_BASE}/workspace/tasks/${id}`, {
      method: 'DELETE',
    });
    return res.json();
  },

  async generateWriterTemplate(template_type: string, topic: string, tone: string): Promise<{ prompt: string }> {
    const res = await fetch(`${API_BASE}/workspace/writer-template`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ template_type, topic, tone }),
    });
    return res.json();
  },

  // Dev Tools
  async analyzeRepo(path: string): Promise<any> {
    const res = await fetch(`${API_BASE}/dev/analyze-repo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path }),
    });
    return res.json();
  },

  async testApi(url: string, method: string, headers: any, body: any): Promise<any> {
    const res = await fetch(`${API_BASE}/dev/test-api`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, method, headers, body }),
    });
    return res.json();
  }
};
