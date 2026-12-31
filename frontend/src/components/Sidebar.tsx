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
  Sparkles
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
    createFolder
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderModal, setShowFolderModal] = useState(false);

  const filteredConvs = conversations.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'chat', label: 'Workspace Chat', icon: MessageSquare },
    { id: 'knowledge', label: 'Knowledge Vault', icon: Database },
    { id: 'memory', label: 'Memory', icon: Brain },
    { id: 'agents', label: 'Agents', icon: Bot },
    { id: 'workspace', label: 'Productivity', icon: Briefcase },
    { id: 'dev', label: 'Developer', icon: Code },
  ];

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    await createFolder(newFolderName.trim());
    setNewFolderName('');
    setShowFolderModal(false);
  };

  return (
    <aside className="w-64 h-[calc(100vh-1.5rem)] my-3 ml-3 rounded-2xl glass-panel flex flex-col justify-between select-none z-20 overflow-hidden">
      {/* Top Branding & Nav */}
      <div className="flex flex-col min-h-0 flex-1">
        <div className="px-4 py-4 border-b border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500/90 via-purple-600/80 to-zinc-800 flex items-center justify-center border border-white/15 shadow-[0_4px_16px_rgba(139,92,246,0.22)]">
              <Sparkles className="w-4 h-4 text-zinc-100" />
            </div>
            <div>
              <h1 className="font-semibold text-[15px] tracking-tight text-zinc-900 dark:text-zinc-100">
                Nexa AI
              </h1>
              <span className="block text-[9px] font-mono text-zinc-500 tracking-[0.18em] uppercase">
                Local Lab
              </span>
            </div>
          </div>

          <div
            className="flex items-center space-x-1.5 px-2 py-1 rounded-full bg-white/[0.03] border border-white/[0.06]"
            title={isOllamaOnline ? 'Ollama Connected' : 'Local Offline Engine'}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isOllamaOnline ? 'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]' : 'bg-zinc-500'}`} />
            <span className="text-[10px] font-mono text-zinc-400">{isOllamaOnline ? 'Live' : 'Local'}</span>
          </div>
        </div>

        {/* Minimal Navigation */}
        <nav className="p-2.5 space-y-0.5">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-violet-500/15 dark:bg-violet-500/[0.12] text-violet-700 dark:text-violet-200 border border-violet-400/30 dark:border-violet-400/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-900/[0.04] dark:hover:bg-white/[0.035] border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-violet-300' : 'text-zinc-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* New Chat & Search */}
        {activeTab === 'chat' && (
          <div className="px-2.5 pt-2.5 pb-1 space-y-2 border-t border-white/[0.05] mt-1">
            <button
              onClick={() => createNewConversation()}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-xl bg-violet-600/90 hover:bg-violet-500 text-zinc-50 font-medium text-xs border border-violet-400/25 shadow-[0_4px_18px_rgba(139,92,246,0.22)] transition-all active:scale-[0.98]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Session</span>
            </button>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-zinc-500" />
              <input
                type="text"
                placeholder="Filter sessions..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full glass-input text-xs rounded-xl pl-8 pr-3 py-2 text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 outline-none"
              />
            </div>
          </div>
        )}

        {/* Conversation List */}
        {activeTab === 'chat' && (
          <div className="px-2 mt-2 flex-1 overflow-y-auto space-y-0.5 pb-2">
            <div className="flex items-center justify-between px-2.5 py-1 text-[10px] font-medium text-zinc-500 uppercase tracking-[0.14em]">
              <span>Recent</span>
              <button
                onClick={() => setShowFolderModal(true)}
                className="hover:text-zinc-300 transition-colors"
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
                  className={`group relative flex items-center justify-between px-2.5 py-2 rounded-xl text-xs cursor-pointer transition-all ${
                    isActive
                      ? 'bg-zinc-900/[0.06] dark:bg-white/[0.06] text-zinc-900 dark:text-zinc-100 font-medium border border-zinc-900/[0.08] dark:border-white/[0.07]'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-900/[0.03] dark:hover:bg-white/[0.03] hover:text-zinc-900 dark:hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2 min-w-0 pr-2">
                    <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${conv.is_pinned ? 'text-violet-300' : 'text-zinc-600'}`} />
                    <span className="truncate">{conv.title}</span>
                  </div>

                  <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-1 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePinConversation(conv.id, conv.is_pinned);
                      }}
                      className="p-1 hover:text-violet-300 transition-colors"
                      title={conv.is_pinned ? 'Unpin' : 'Pin'}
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

      {/* Bottom Settings */}
      <div className="p-2.5 border-t border-white/[0.05]">
        <button
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
            activeTab === 'settings'
              ? 'bg-violet-500/15 dark:bg-violet-500/[0.12] text-violet-700 dark:text-violet-200 border border-violet-400/30 dark:border-violet-400/20'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-900/[0.04] dark:hover:bg-white/[0.035] hover:text-zinc-900 dark:hover:text-zinc-100 border border-transparent'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <div className="w-6 h-6 rounded-lg bg-white/[0.06] border border-white/[0.08] flex items-center justify-center font-mono text-zinc-300 text-[10px]">
              NX
            </div>
            <span className="truncate">Settings</span>
          </div>
          <Settings className="w-3.5 h-3.5 text-zinc-500" />
        </button>
      </div>

      {/* Create Folder Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass-panel p-5 rounded-2xl w-80 space-y-4">
            <h3 className="text-sm font-semibold text-zinc-100">Create Folder</h3>
            <form onSubmit={handleCreateFolder} className="space-y-3">
              <input
                type="text"
                placeholder="Folder name..."
                value={newFolderName}
                onChange={e => setNewFolderName(e.target.value)}
                className="w-full glass-input text-xs rounded-xl px-3 py-2.5 text-zinc-100 outline-none"
                autoFocus
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowFolderModal(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:bg-white/[0.05]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg text-xs bg-violet-600 text-white font-medium hover:bg-violet-500"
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
