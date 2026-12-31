import React, { useState } from 'react';
import { 
  MessageSquare, 
  Database, 
  Brain, 
  Bot, 
  Briefcase, 
  Code, 
  Settings, 
  Plus, 
  Pin, 
  Trash2, 
  Search, 
  FolderPlus, 
  Folder as FolderIcon,
  ChevronDown,
  Sparkles,
  Radio
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { ActiveTab } from '../types';

export const Sidebar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    conversations, 
    activeConversationId, 
    setActiveConversationId,
    createNewConversation,
    deleteConversation,
    togglePinConversation,
    isOllamaOnline,
    folders,
    createFolder
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderModal, setShowFolderModal] = useState(false);

  const filteredConvs = conversations.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'chat', label: 'AI Workspace Chat', icon: MessageSquare },
    { id: 'knowledge', label: 'Knowledge Vault (RAG)', icon: Database },
    { id: 'memory', label: 'Personal Memory', icon: Brain },
    { id: 'agents', label: 'AI Agents Hub', icon: Bot },
    { id: 'workspace', label: 'AI Productivity', icon: Briefcase },
    { id: 'dev', label: 'Developer Studio', icon: Code },
  ];

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    await createFolder(newFolderName.trim());
    setNewFolderName('');
    setShowFolderModal(false);
  };

  return (
    <aside className="w-72 h-screen glass-panel border-r border-slate-800/60 flex flex-col justify-between select-none z-20">
      {/* Top Header & Branding */}
      <div>
        <div className="p-4 border-b border-slate-800/40 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
                NEXA AI
              </h1>
              <span className="text-[10px] font-mono text-indigo-400 tracking-widest uppercase">
                Local-First AI Workspace
              </span>
            </div>
          </div>
          
          <div className="flex items-center space-x-1" title={isOllamaOnline ? "Ollama Connected" : "Local Offline Engine"}>
            <Radio className={`w-3.5 h-3.5 ${isOllamaOnline ? 'text-emerald-400 animate-pulse' : 'text-amber-400'}`} />
            <span className="text-[11px] font-mono text-slate-400">{isOllamaOnline ? 'Local' : 'Offline'}</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="p-2 space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive 
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm shadow-indigo-500/10' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Action Button & Search */}
        {activeTab === 'chat' && (
          <div className="px-3 pt-2 pb-1 space-y-2 border-t border-slate-800/40 mt-2">
            <button
              onClick={() => createNewConversation()}
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-sm shadow-lg shadow-indigo-600/25 transition-all active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              <span>New Conversation</span>
            </button>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-500" />
              <input
                type="text"
                placeholder="Search chats..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full glass-input text-xs rounded-lg pl-8 pr-3 py-2 text-slate-200 placeholder-slate-500 outline-none"
              />
            </div>
          </div>
        )}

        {/* Conversation List */}
        {activeTab === 'chat' && (
          <div className="px-2 mt-2 max-h-[calc(100vh-420px)] overflow-y-auto space-y-1">
            <div className="flex items-center justify-between px-3 py-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <span>Chats History</span>
              <button 
                onClick={() => setShowFolderModal(true)}
                className="hover:text-slate-300" 
                title="Create Folder"
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </button>
            </div>

            {filteredConvs.map(conv => {
              const isActive = activeConversationId === conv.id;
              return (
                <div
                  key={conv.id}
                  onClick={() => setActiveConversationId(conv.id)}
                  className={`group relative flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer transition-all ${
                    isActive
                      ? 'bg-slate-800/80 text-white font-medium border border-slate-700/60 shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-2 min-w-0 pr-2">
                    <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${conv.is_pinned ? 'text-amber-400' : 'text-slate-500'}`} />
                    <span className="truncate">{conv.title}</span>
                  </div>

                  <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-1 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePinConversation(conv.id, conv.is_pinned);
                      }}
                      className="p-1 hover:text-amber-400 transition-colors"
                      title={conv.is_pinned ? "Unpin" : "Pin"}
                    >
                      <Pin className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversation(conv.id);
                      }}
                      className="p-1 hover:text-rose-400 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom User / Settings Profile */}
      <div className="p-3 border-t border-slate-800/40">
        <button
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
            activeTab === 'settings' 
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' 
              : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center font-bold text-indigo-300 text-xs">
              NX
            </div>
            <span className="truncate">System Settings</span>
          </div>
          <Settings className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      {/* Create Folder Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel p-5 rounded-2xl w-80 space-y-4">
            <h3 className="text-sm font-semibold text-white">Create Conversation Folder</h3>
            <form onSubmit={handleCreateFolder} className="space-y-3">
              <input
                type="text"
                placeholder="Folder name..."
                value={newFolderName}
                onChange={e => setNewFolderName(e.target.value)}
                className="w-full glass-input text-xs rounded-xl px-3 py-2.5 text-white outline-none"
                autoFocus
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowFolderModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg text-xs bg-indigo-600 text-white font-medium hover:bg-indigo-500"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
};
