import React from 'react';
import { Cpu, Brain, Database, Mic, Sun, Moon } from 'lucide-react';
import { useStore } from '../store/useStore';

export const Header: React.FC = () => {
  const { 
    models, 
    selectedModel, 
    setSelectedModel, 
    useMemory, 
    setUseMemory, 
    useRag, 
    setUseRag,
    theme,
    toggleTheme,
    setVoiceModalOpen,
    isOllamaOnline
  } = useStore();

  return (
    <header className="h-14 border-b border-zinc-200/80 dark:border-white/[0.05] px-6 flex items-center justify-between z-10 transition-colors">
      {/* Left: Minimal Model Selector */}
      <div className="flex items-center">
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.07] hover:border-violet-400/40 dark:hover:border-violet-400/25 transition-colors text-xs">
          <span className={`w-1.5 h-1.5 rounded-full ${isOllamaOnline ? 'bg-violet-500 dark:bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]' : 'bg-zinc-400 dark:bg-zinc-500'}`} />
          <Cpu className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="bg-transparent text-zinc-800 dark:text-zinc-200 font-medium outline-none cursor-pointer pr-1"
          >
            {models.length > 0 ? (
              models.map((m) => (
                <option key={m.name} value={m.name} className="bg-white dark:bg-[#0b0b12] text-zinc-800 dark:text-zinc-200">
                  {m.name}
                </option>
              ))
            ) : (
              <option value="llama3:latest" className="bg-white dark:bg-[#0b0b12] text-zinc-800 dark:text-zinc-200">
                llama3:latest
              </option>
            )}
          </select>
        </div>
      </div>

      {/* Right: Quiet Controls */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setUseRag(!useRag)}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
            useRag
              ? 'bg-violet-500/15 dark:bg-violet-500/[0.12] text-violet-700 dark:text-violet-200 border border-violet-400/35 dark:border-violet-400/25'
              : 'bg-white/70 dark:bg-white/[0.02] text-zinc-500 border border-zinc-200/80 dark:border-white/[0.06] hover:text-zinc-800 dark:hover:text-zinc-300'
          }`}
          title="Toggle Knowledge Vault (RAG Context)"
        >
          <Database className="w-3.5 h-3.5" />
          <span>Vault</span>
        </button>

        <button
          onClick={() => setUseMemory(!useMemory)}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
            useMemory
              ? 'bg-violet-500/15 dark:bg-violet-500/[0.12] text-violet-700 dark:text-violet-200 border border-violet-400/35 dark:border-violet-400/25'
              : 'bg-white/70 dark:bg-white/[0.02] text-zinc-500 border border-zinc-200/80 dark:border-white/[0.06] hover:text-zinc-800 dark:hover:text-zinc-300'
          }`}
          title="Toggle Personal Memory Retrieval"
        >
          <Brain className="w-3.5 h-3.5" />
          <span>Memory</span>
        </button>

        <button
          onClick={() => setVoiceModalOpen(true)}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/80 dark:bg-white/[0.04] hover:bg-violet-500/15 text-zinc-700 dark:text-zinc-200 hover:text-violet-700 dark:hover:text-violet-200 border border-zinc-200/80 dark:border-white/[0.08] hover:border-violet-400/30 transition-all"
        >
          <Mic className="w-3.5 h-3.5 text-violet-500 dark:text-violet-300" />
          <span>Voice</span>
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-white/80 dark:bg-white/[0.03] hover:bg-zinc-100 dark:hover:bg-white/[0.06] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 border border-zinc-200/80 dark:border-white/[0.06] transition-colors"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-zinc-300" /> : <Moon className="w-3.5 h-3.5 text-violet-600" />}
        </button>
      </div>
    </header>
  );
};
