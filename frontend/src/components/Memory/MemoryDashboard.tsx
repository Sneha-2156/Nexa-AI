import React, { useState, useEffect } from 'react';
import { Brain, Plus, Trash2, Shield, Sparkles, Check, Lock, Edit3 } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { api } from '../../services/api';
import { MemoryItem } from '../../types';

export const MemoryDashboard: React.FC = () => {
  const { memories, fetchMemories, useMemory, setUseMemory } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<'preference' | 'fact' | 'goal' | 'context'>('fact');
  const [privacyLevel, setPrivacyLevel] = useState<'normal' | 'private' | 'sensitive'>('normal');

  useEffect(() => {
    fetchMemories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    await api.createMemory(content.trim(), category, privacyLevel);
    setContent('');
    setShowAddModal(false);
    fetchMemories();
  };

  const handleDelete = async (id: string) => {
    await api.deleteMemory(id);
    fetchMemories();
  };

  const handleToggleActive = async (mem: MemoryItem) => {
    await api.updateMemory(mem.id, { is_active: !mem.is_active });
    fetchMemories();
  };

  return (
    <div className="flex-1 h-[calc(100vh-3.5rem)] overflow-y-auto p-8 space-y-8 bg-transparent">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
            <Brain className="w-6 h-6 text-violet-400" />
            <span>Personal Memory Engine</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Nexa AI remembers your preferences, facts, and goals across conversations to personalize responses.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setUseMemory(!useMemory)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 border transition-all ${
              useMemory
                ? 'bg-violet-600/20 text-violet-300 border-violet-500/40 shadow-lg shadow-violet-500/10'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Memory Engine: {useMemory ? 'ENABLED' : 'DISABLED'}</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-violet-600/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Memory</span>
          </button>
        </div>
      </div>

      {/* Memory Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Facts', val: memories.length, color: 'text-violet-400' },
          { label: 'Preferences', val: memories.filter(m => m.category === 'preference').length, color: 'text-cyan-400' },
          { label: 'Goals', val: memories.filter(m => m.category === 'goal').length, color: 'text-emerald-400' },
          { label: 'Active Contexts', val: memories.filter(m => m.is_active).length, color: 'text-indigo-400' }
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-4 rounded-2xl border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">{stat.label}</div>
            <div className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.val}</div>
          </div>
        ))}
      </div>

      {/* Memory List */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Stored Facts & Preferences</h3>

        {memories.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-2xl text-slate-500 text-xs">
            No memories stored yet. Talk to Nexa AI or manually add memories to train your assistant!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {memories.map((mem) => (
              <div
                key={mem.id}
                className={`glass-panel p-4 rounded-2xl border transition-all space-y-3 ${
                  mem.is_active ? 'border-slate-800 hover:border-violet-500/40' : 'border-slate-800/40 opacity-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                    mem.category === 'preference' ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20' :
                    mem.category === 'goal' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' :
                    'bg-violet-500/10 text-violet-300 border-violet-500/20'
                  }`}>
                    {mem.category}
                  </span>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleToggleActive(mem)}
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                        mem.is_active ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {mem.is_active ? 'Active' : 'Disabled'}
                    </button>
                    <button
                      onClick={() => handleDelete(mem.id)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-sm font-medium text-slate-200">{mem.content}</p>

                <div className="text-[10px] text-slate-500 font-mono flex items-center space-x-2">
                  <Lock className="w-3 h-3 text-slate-600" />
                  <span>Privacy: {mem.privacy_level}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Memory Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel p-6 rounded-2xl w-full max-w-md space-y-4">
            <h3 className="text-sm font-semibold text-white">Add Persistent Memory Fact</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Memory Content</label>
                <textarea
                  rows={3}
                  placeholder="e.g. User prefers Python for backend and TypeScript for frontend..."
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  className="w-full glass-input text-xs rounded-xl p-3 text-white outline-none"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e: any) => setCategory(e.target.value)}
                    className="w-full glass-input text-xs rounded-xl p-2.5 text-white bg-slate-900 outline-none"
                  >
                    <option value="fact">Fact</option>
                    <option value="preference">Preference</option>
                    <option value="goal">Goal</option>
                    <option value="context">Context</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Privacy Level</label>
                  <select
                    value={privacyLevel}
                    onChange={(e: any) => setPrivacyLevel(e.target.value)}
                    className="w-full glass-input text-xs rounded-xl p-2.5 text-white bg-slate-900 outline-none"
                  >
                    <option value="normal">Normal</option>
                    <option value="private">Private</option>
                    <option value="sensitive">Sensitive</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs bg-violet-600 text-white font-semibold hover:bg-violet-500"
                >
                  Save Fact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
