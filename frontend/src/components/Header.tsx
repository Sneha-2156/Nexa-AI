import React from 'react';
import { Cpu, Brain, Database, Mic, Sun, Moon, Sparkles } from 'lucide-react';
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
    setVoiceModalOpen
  } = useStore();

  return (
    <header className="h-14 border-b border-slate-800/40 glass-panel px-6 flex items-center justify-between z-10">
      {/* Left: Active Model Selector */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
          <Cpu className="w-4 h-4 text-indigo-400" />
          <span className="text-slate-400 font-medium">Model:</span>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="bg-transparent text-indigo-300 font-semibold outline-none cursor-pointer"
          >
            {models.length > 0 ? (
              models.map((m) => (
                <option key={m.name} value={m.name} className="bg-slate-900 text-slate-200">
                  {m.name}
                </option>
              ))
            ) : (
              <option value="llama3:latest" className="bg-slate-900 text-slate-200">
                llama3:latest (Local)
              </option>
            )}
          </select>
        </div>
      </div>

      {/* Right: Controls & Toggles */}
      <div className="flex items-center space-x-3">
        {/* RAG Vault Context Toggle */}
        <button
          onClick={() => setUseRag(!useRag)}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
            useRag
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm shadow-emerald-500/10'
              : 'bg-slate-800/40 text-slate-500 border border-slate-800'
          }`}
          title="Toggle Knowledge Vault (RAG Context)"
        >
          <Database className="w-3.5 h-3.5" />
          <span>Vault RAG {useRag ? 'ON' : 'OFF'}</span>
        </button>

        {/* Long-Term Memory Toggle */}
        <button
          onClick={() => setUseMemory(!useMemory)}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
            useMemory
              ? 'bg-violet-500/15 text-violet-300 border border-violet-500/30 shadow-sm shadow-violet-500/10'
              : 'bg-slate-800/40 text-slate-500 border border-slate-800'
          }`}
          title="Toggle Personal Memory Retrieval"
        >
          <Brain className="w-3.5 h-3.5" />
          <span>Memory {useMemory ? 'ON' : 'OFF'}</span>
        </button>

        {/* Voice Assistant Launcher */}
        <button
          onClick={() => setVoiceModalOpen(true)}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 text-cyan-300 border border-cyan-500/30 shadow-sm transition-all"
        >
          <Mic className="w-3.5 h-3.5 text-cyan-400" />
          <span>Voice Mode</span>
        </button>

        {/* Dark / Light Mode Switch */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700/40 transition-colors"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
        </button>
      </div>
    </header>
  );
};
