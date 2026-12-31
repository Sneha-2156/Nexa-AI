import React, { useState, useEffect } from 'react';
import { Bot, Code, Search, GraduationCap, Briefcase, Plus, Play, Sparkles, Sliders } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { api } from '../../services/api';
import { AgentItem } from '../../types';

export const AgentHub: React.FC = () => {
  const { agents, fetchAgents, setActiveAgentId, setActiveTab, createNewConversation } = useStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [description, setDescription] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [temperature, setTemperature] = useState(0.7);

  useEffect(() => {
    fetchAgents();
  }, []);

  const getAgentIcon = (avatar: string) => {
    switch (avatar.toLowerCase()) {
      case 'code': return Code;
      case 'search': return Search;
      case 'graduationcap': return GraduationCap;
      case 'briefcase': return Briefcase;
      default: return Bot;
    }
  };

  const handleLaunch = async (agent: AgentItem) => {
    setActiveAgentId(agent.id);
    await createNewConversation(`Chat with ${agent.name}`);
    setActiveTab('chat');
  };

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !role || !systemPrompt) return;
    await api.createCustomAgent({
      name,
      role,
      description: description || `Custom agent for ${role}`,
      system_prompt: systemPrompt,
      temperature,
      avatar: 'Bot'
    });
    setName('');
    setRole('');
    setDescription('');
    setSystemPrompt('');
    setShowCreateModal(false);
    fetchAgents();
  };

  return (
    <div className="flex-1 h-[calc(100vh-3.5rem)] overflow-y-auto p-8 space-y-8 bg-transparent">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
            <Bot className="w-6 h-6 text-indigo-400" />
            <span>AI Agents Marketplace</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Deploy specialized, task-tuned local AI agents for coding, research, tutoring, or custom prompt flows.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium shadow-[0_4px_18px_rgba(139,92,246,0.25)] transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Create Custom Agent</span>
        </button>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {agents.map((agent) => {
          const Icon = getAgentIcon(agent.avatar);
          return (
            <div
              key={agent.id}
              className="glass-panel p-6 rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] hover:border-violet-400/40 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-11 h-11 rounded-2xl bg-violet-500/12 border border-violet-400/25 flex items-center justify-center text-violet-600 dark:text-violet-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{agent.name}</h3>
                      <span className="text-xs font-mono text-violet-600 dark:text-violet-300">{agent.role}</span>
                    </div>
                  </div>

                  {agent.is_custom && (
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 border border-violet-400/25">
                      Custom
                    </span>
                  )}
                </div>

                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{agent.description}</p>
              </div>

              <div className="pt-3 border-t border-zinc-200/70 dark:border-white/[0.06] flex items-center justify-between">
                <div className="text-[11px] font-mono text-zinc-500 flex items-center space-x-1">
                  <Sliders className="w-3 h-3" />
                  <span>Temp: {agent.temperature}</span>
                </div>

                <button
                  onClick={() => handleLaunch(agent)}
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-violet-500/15 hover:bg-violet-600 text-violet-700 dark:text-violet-200 hover:text-white border border-violet-400/30 text-xs font-medium transition-all active:scale-95"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Launch Agent</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Custom Agent Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel p-6 rounded-2xl w-full max-w-lg space-y-4">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>Architect Custom AI Agent</span>
            </h3>

            <form onSubmit={handleCreateAgent} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Agent Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Legal Contract Reviewer"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full glass-input text-xs rounded-xl p-2.5 text-white outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Agent Role</label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Corporate Counsel"
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    className="w-full glass-input text-xs rounded-xl p-2.5 text-white outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Short Description</label>
                <input
                  type="text"
                  placeholder="What does this agent excel at?"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full glass-input text-xs rounded-xl p-2.5 text-white outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">System Instructions (Prompt)</label>
                <textarea
                  rows={4}
                  placeholder="Define exact guidelines, behavior, tone, and step-by-step logic..."
                  value={systemPrompt}
                  onChange={e => setSystemPrompt(e.target.value)}
                  className="w-full glass-input text-xs rounded-xl p-3 text-white outline-none font-mono"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs bg-indigo-600 text-white font-semibold hover:bg-indigo-500"
                >
                  Save Agent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
