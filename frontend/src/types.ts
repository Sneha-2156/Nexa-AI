export type ActiveTab = 'chat' | 'knowledge' | 'memory' | 'agents' | 'workspace' | 'dev' | 'settings';

export interface ModelInfo {
  name: string;
  details?: {
    parameter_size?: string;
    family?: string;
  };
}

export interface SourceCitation {
  source_id: number;
  filename: string;
  text: string;
  score: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  sources?: SourceCitation[];
  agent_id?: string;
  model_used?: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  title: string;
  folder_id?: string;
  model: string;
  is_pinned: boolean;
  system_prompt?: string;
  created_at: string;
  updated_at: string;
  last_message?: string;
}

export interface Folder {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface MemoryItem {
  id: string;
  category: 'preference' | 'fact' | 'goal' | 'context' | 'general';
  content: string;
  confidence: number;
  is_active: boolean;
  privacy_level: 'normal' | 'private' | 'sensitive';
  created_at: string;
}

export interface DocumentItem {
  id: string;
  filename: string;
  file_type: string;
  file_size: number;
  chunk_count: number;
  upload_date: string;
}

export interface AgentItem {
  id: string;
  name: string;
  role: string;
  description: string;
  avatar: string;
  category: string;
  temperature: number;
  system_prompt: string;
  is_custom?: boolean;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  folder: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  subtasks: { id: string; title: string; completed: boolean }[];
  due_date?: string;
}
