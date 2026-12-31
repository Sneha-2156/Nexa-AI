import { create } from 'zustand';
import { ActiveTab, Conversation, Folder, MemoryItem, DocumentItem, AgentItem, ModelInfo, Message } from '../types';
import { api, getApiBase } from '../services/api';

interface AppState {
  // Navigation & Theme
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  isVoiceModalOpen: boolean;
  setVoiceModalOpen: (open: boolean) => void;

  // Ollama Models
  models: ModelInfo[];
  selectedModel: string;
  isOllamaOnline: boolean;
  setSelectedModel: (model: string) => void;
  fetchModels: () => Promise<void>;

  // Conversations & Chat
  conversations: Conversation[];
  activeConversationId: string | null;
  currentMessages: Message[];
  isStreaming: boolean;
  activeAgentId: string | null;
  useMemory: boolean;
  useRag: boolean;
  ragWarning: string | null;
  setRagWarning: (val: string | null) => void;

  setActiveConversationId: (id: string | null) => void;
  setActiveAgentId: (id: string | null) => void;
  setUseMemory: (val: boolean) => void;
  setUseRag: (val: boolean) => void;
  
  fetchConversations: () => Promise<void>;
  fetchConversationDetail: (id: string) => Promise<void>;
  createNewConversation: (title?: string, folder_id?: string) => Promise<string>;
  deleteConversation: (id: string) => Promise<void>;
  togglePinConversation: (id: string, currentPinned: boolean) => Promise<void>;
  sendMessageStream: (content: string) => Promise<void>;

  // Folders
  folders: Folder[];
  fetchFolders: () => Promise<void>;
  createFolder: (name: string) => Promise<void>;

  // Knowledge & Memory
  documents: DocumentItem[];
  memories: MemoryItem[];
  agents: AgentItem[];
  fetchDocuments: () => Promise<void>;
  uploadDocument: (file: File) => Promise<any>;
  fetchMemories: () => Promise<void>;
  fetchAgents: () => Promise<void>;
}

const getInitialTheme = (): 'dark' | 'light' => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('nexa-theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.classList.toggle('dark', saved === 'dark');
      document.documentElement.classList.toggle('light', saved === 'light');
      return saved;
    }
  }
  return 'dark';
};

export const useStore = create<AppState>((set, get) => ({
  activeTab: 'chat',
  setActiveTab: (tab) => set({ activeTab: tab }),
  theme: getInitialTheme(),
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    document.documentElement.classList.toggle('light', next === 'light');
    localStorage.setItem('nexa-theme', next);
    (window as any).nexa?.theme?.set(next);
    set({ theme: next });
  },
  isVoiceModalOpen: false,
  setVoiceModalOpen: (open) => set({ isVoiceModalOpen: open }),

  models: [],
  selectedModel: 'llama3:latest',
  isOllamaOnline: false,
  setSelectedModel: (model) => set({ selectedModel: model }),

  fetchModels: async () => {
    try {
      const data = await api.getModels();
      set({ models: data.models, isOllamaOnline: data.is_ollama_online });
      if (data.models.length > 0 && !get().selectedModel) {
        set({ selectedModel: data.models[0].name });
      }
    } catch (e) {
      console.error('Failed to fetch models:', e);
    }
  },

  conversations: [],
  activeConversationId: null,
  currentMessages: [],
  isStreaming: false,
  activeAgentId: null,
  useMemory: true,
  useRag: true,
  ragWarning: null,
  setRagWarning: (val) => set({ ragWarning: val }),

  setActiveConversationId: (id) => {
    set({ activeConversationId: id });
    if (id) {
      get().fetchConversationDetail(id);
    } else {
      set({ currentMessages: [] });
    }
  },

  setActiveAgentId: (id) => set({ activeAgentId: id }),
  setUseMemory: (val) => set({ useMemory: val }),
  setUseRag: (val) => set({ useRag: val }),

  fetchConversations: async () => {
    try {
      const convs = await api.getConversations();
      set({ conversations: convs });
      if (convs.length > 0 && !get().activeConversationId) {
        get().setActiveConversationId(convs[0].id);
      }
    } catch (e) {
      console.error('Failed to fetch conversations:', e);
    }
  },

  fetchConversationDetail: async (id: string) => {
    try {
      const detail = await api.getConversation(id);
      set({ currentMessages: detail.messages || [], selectedModel: detail.model || get().selectedModel });
    } catch (e) {
      console.error('Failed to fetch conversation details:', e);
    }
  },

  createNewConversation: async (title, folder_id) => {
    const conv = await api.createConversation(title, get().selectedModel, folder_id);
    await get().fetchConversations();
    get().setActiveConversationId(conv.id);
    return conv.id;
  },

  deleteConversation: async (id) => {
    await api.deleteConversation(id);
    const updated = get().conversations.filter(c => c.id !== id);
    set({ conversations: updated });
    if (get().activeConversationId === id) {
      const nextId = updated.length > 0 ? updated[0].id : null;
      get().setActiveConversationId(nextId);
    }
  },

  togglePinConversation: async (id, currentPinned) => {
    await api.updateConversation(id, { is_pinned: !currentPinned });
    get().fetchConversations();
  },

  sendMessageStream: async (content: string) => {
    let convId = get().activeConversationId;
    if (!convId) {
      convId = await get().createNewConversation(content.slice(0, 30));
    }

    const tempUserMsg: Message = {
      id: `temp-u-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    };

    const tempAsstMsg: Message = {
      id: `temp-a-${Date.now()}`,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString()
    };

    set(state => ({
      currentMessages: [...state.currentMessages, tempUserMsg, tempAsstMsg],
      isStreaming: true,
      ragWarning: null
    }));

    try {
      const response = await fetch(`${getApiBase()}/chat/conversations/${convId}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          model: get().selectedModel,
          use_rag: get().useRag,
          use_memory: get().useMemory,
          agent_id: get().activeAgentId
        })
      });

      if (!response.ok) {
        let errDetail = `Request failed (${response.status})`;
        try {
          const errJson = await response.json();
          if (errJson?.detail) errDetail = errJson.detail;
        } catch {}
        throw new Error(errDetail);
      }

      if (!response.body) return;

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let sources: any[] = [];
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop() || '';

        for (const part of parts) {
          const trimmed = part.trim();
          if (trimmed.startsWith('data: ')) {
            try {
              const data = JSON.parse(trimmed.slice(6));
              if (data.type === 'metadata') {
                sources = data.sources || [];
                set({ ragWarning: data.warning || null });
              } else if (data.type === 'content') {
                fullText += data.delta;
                set(state => {
                  const msgs = [...state.currentMessages];
                  const lastIdx = msgs.length - 1;
                  if (lastIdx >= 0) {
                    msgs[lastIdx] = {
                      ...msgs[lastIdx],
                      content: fullText,
                      sources
                    };
                  }
                  return { currentMessages: msgs };
                });
              } else if (data.type === 'error') {
                throw new Error(data.message || 'Streaming error');
              }
            } catch (e: any) {
              if (e?.message && e.message !== 'Unexpected end of JSON input') {
                throw e;
              }
            }
          }
        }
      }

      if (buffer.trim().startsWith('data: ')) {
        try {
          const data = JSON.parse(buffer.trim().slice(6));
          if (data.type === 'content') {
            fullText += data.delta;
            set(state => {
              const msgs = [...state.currentMessages];
              const lastIdx = msgs.length - 1;
              if (lastIdx >= 0) {
                msgs[lastIdx] = { ...msgs[lastIdx], content: fullText, sources };
              }
              return { currentMessages: msgs };
            });
          } else if (data.type === 'error') {
            throw new Error(data.message || 'Streaming error');
          }
        } catch (e: any) {
          if (e?.message) throw e;
        }
      }
    } catch (e: any) {
      console.error('Streaming error:', e);
      set(state => {
        const msgs = [...state.currentMessages];
        const lastIdx = msgs.length - 1;
        if (lastIdx >= 0 && msgs[lastIdx].role === 'assistant' && !msgs[lastIdx].content) {
          msgs[lastIdx] = {
            ...msgs[lastIdx],
            content: `Error: ${e?.message || 'Failed to generate response.'}`
          };
        }
        return { currentMessages: msgs };
      });
    } finally {
      set({ isStreaming: false });
      get().fetchConversations();
    }
  },

  folders: [],
  fetchFolders: async () => {
    const data = await api.getFolders();
    set({ folders: data });
  },
  createFolder: async (name) => {
    await api.createFolder(name);
    get().fetchFolders();
  },

  documents: [],
  memories: [],
  agents: [],
  fetchDocuments: async () => {
    const docs = await api.getDocuments();
    set({ documents: docs });
  },
  uploadDocument: async (file: File) => {
    const res = await api.uploadDocument(file);
    await get().fetchDocuments();
    return res;
  },
  fetchMemories: async () => {
    const mems = await api.getMemories();
    set({ memories: mems });
  },
  fetchAgents: async () => {
    const ags = await api.getAgents();
    set({ agents: ags });
  }
}));
