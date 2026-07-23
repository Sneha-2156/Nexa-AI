import React, { useState } from 'react';
import { Settings, Server, Shield, Database, Cpu, Moon, Sun, Save } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const SettingsModal: React.FC = () => {
  const { 
    selectedModel, 
    setSelectedModel, 
    models, 
    isOllamaOnline, 
    useMemory, 
    setUseMemory, 
    useRag, 
    setUseRag,
    theme,
    toggleTheme
  } = useStore();

  const [ollamaUrl, setOllamaUrl] = useState('http://localhost:11434');

  return (
    <div className="flex-1 h-[calc(100vh-3.5rem)] overflow-y-auto p-8 space-y-8 bg-[#0b0f19]">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
          <Settings className="w-6 h-6 text-indigo-400" />
          <span>System Settings & Local AI Config</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Configure local LLM host parameters, memory privacy controls, and workspace defaults.
        </p>
      </div>

      <div className="max-w-3xl space-y-6">
        {/* Ollama Host Configuration */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center space-x-2">
            <Server className="w-4 h-4 text-indigo-400" />
            <span>Ollama Backend Connection</span>
          </h3>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Ollama Host Base URL</label>
              <input
                type="text"
                value={ollamaUrl}
                onChange={e => setOllamaUrl(e.target.value)}
                className="w-full glass-input text-xs rounded-xl p-3 text-white outline-none font-mono"
              />
            </div>

            <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-slate-400">Host Connection Status:</span>
              <span className={`font-semibold ${isOllamaOnline ? 'text-emerald-400' : 'text-amber-400'}`}>
                {isOllamaOnline ? '● Online & Connected' : '● Offline (Local Fallback Active)'}
              </span>
            </div>
          </div>
        </div>

        {/* Model Defaults */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-violet-400" />
            <span>Default AI Model</span>
          </h3>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Default Model for New Chats</label>
            <select
              value={selectedModel}
              onChange={e => setSelectedModel(e.target.value)}
              className="w-full glass-input text-xs rounded-xl p-3 bg-slate-900 text-white outline-none"
            >
              {models.map(m => (
                <option key={m.name} value={m.name}>
                  {m.name} ({m.details?.parameter_size || 'Local'})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Privacy & Security */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center space-x-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>Privacy & Security Controls</span>
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <div>
                <div className="text-xs font-semibold text-slate-200">Personal Memory Retrieval</div>
                <div className="text-[11px] text-slate-500">Inject user preferences into system prompt</div>
              </div>
              <input
                type="checkbox"
                checked={useMemory}
                onChange={e => setUseMemory(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <div>
                <div className="text-xs font-semibold text-slate-200">Knowledge Vault (RAG) Context</div>
                <div className="text-[11px] text-slate-500">Search local vector documents during chat</div>
              </div>
              <input
                type="checkbox"
                checked={useRag}
                onChange={e => setUseRag(e.target.checked)}
                className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center space-x-2">
            <Sun className="w-4 h-4 text-amber-400" />
            <span>Appearance Theme</span>
          </h3>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-300">Active Color Palette</span>
            <button
              onClick={toggleTheme}
              className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-indigo-300 border border-slate-700"
            >
              Toggle {theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
