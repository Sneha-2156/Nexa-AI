import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Server, Cpu, ChevronRight, CheckCircle, AlertTriangle, RefreshCw, ArrowRight } from 'lucide-react';
import { useElectron } from '../../hooks/useElectron';

interface SetupWizardProps {
  onComplete: (config: { ollamaUrl: string; defaultModel: string }) => void;
}

type Step = 'welcome' | 'ollama' | 'model' | 'ready';

export const SetupWizard: React.FC<SetupWizardProps> = ({ onComplete }) => {
  const electron = useElectron();
  const [step, setStep] = useState<Step>('welcome');
  const [ollamaUrl, setOllamaUrl] = useState('http://localhost:11434');
  const [ollamaStatus, setOllamaStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState('llama3:latest');
  const [checking, setChecking] = useState(false);

  const checkOllama = async () => {
    setChecking(true);
    setOllamaStatus('checking');
    try {
      const result = await electron.ollama.check();
      setOllamaStatus(result.online ? 'online' : 'offline');
      if (result.online) {
        // Try to fetch models from API
        const res = await fetch('/api/v1/models/');
        const data = await res.json();
        if (data.models?.length > 0) {
          setAvailableModels(data.models.map((m: any) => m.name));
          setSelectedModel(data.models[0].name);
        }
      }
    } catch {
      setOllamaStatus('offline');
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (step === 'ollama') checkOllama();
  }, [step]);

  const handleComplete = async () => {
    const config = { ollamaUrl, defaultModel: selectedModel };
    await electron.wizard.complete(config);
    onComplete(config);
  };

  const steps: { id: Step; label: string }[] = [
    { id: 'welcome', label: 'Welcome' },
    { id: 'ollama', label: 'Ollama' },
    { id: 'model', label: 'Model' },
    { id: 'ready', label: 'Ready' }
  ];

  const currentIdx = steps.findIndex(s => s.id === step);

  return (
    <div className="fixed inset-0 bg-[#080c16] flex items-center justify-center z-[100]">
      {/* Background ambience */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600/8 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-xl bg-slate-900/90 backdrop-blur-xl border border-slate-700/60 rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-8 pt-8 pb-6 border-b border-slate-800/60">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">Welcome to Nexora AI OS</h1>
              <p className="text-xs text-slate-400">First-time setup — takes about 30 seconds</p>
            </div>
          </div>

          {/* Step indicators */}
          <div className="flex items-center space-x-2">
            {steps.map((s, idx) => (
              <React.Fragment key={s.id}>
                <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  idx === currentIdx
                    ? 'bg-indigo-600/25 text-indigo-300 border border-indigo-500/40'
                    : idx < currentIdx
                    ? 'bg-emerald-600/15 text-emerald-400 border border-emerald-500/20'
                    : 'bg-slate-800/50 text-slate-500'
                }`}>
                  {idx < currentIdx && <CheckCircle className="w-3 h-3" />}
                  <span>{s.label}</span>
                </div>
                {idx < steps.length - 1 && (
                  <div className={`flex-1 h-px ${idx < currentIdx ? 'bg-emerald-500/30' : 'bg-slate-700/50'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Content area */}
        <div className="px-8 py-8 min-h-64">
          <AnimatePresence mode="wait">
            {step === 'welcome' && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-3">
                  <h2 className="text-2xl font-bold text-white">Your local AI operating system</h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Nexora runs entirely on your machine. All conversations, documents, and memories stay private — no cloud, no external APIs, no telemetry.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: '🔒', title: 'Privacy First', desc: '100% local processing' },
                    { icon: '🧠', title: 'Long-term Memory', desc: 'Remembers your context' },
                    { icon: '📚', title: 'Knowledge Vault', desc: 'RAG over your documents' },
                    { icon: '🤖', title: 'AI Agents', desc: 'Specialized assistants' }
                  ].map((f, i) => (
                    <div key={i} className="p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50 space-y-1">
                      <span className="text-lg">{f.icon}</span>
                      <div className="text-xs font-semibold text-slate-200">{f.title}</div>
                      <div className="text-xs text-slate-500">{f.desc}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 'ollama' && (
              <motion.div
                key="ollama"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                    <Server className="w-5 h-5 text-indigo-400" />
                    <span>Ollama Connection</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Nexora uses Ollama to run local AI models. Make sure Ollama is installed and running.</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-slate-400 block mb-1.5">Ollama Host URL</label>
                    <input
                      type="text"
                      value={ollamaUrl}
                      onChange={e => setOllamaUrl(e.target.value)}
                      className="w-full bg-slate-800/60 border border-slate-700 text-white text-sm rounded-xl px-4 py-2.5 outline-none focus:border-indigo-500/60 font-mono"
                    />
                  </div>

                  <div className={`flex items-center justify-between px-4 py-3 rounded-xl border ${
                    ollamaStatus === 'online' ? 'bg-emerald-500/10 border-emerald-500/30' :
                    ollamaStatus === 'offline' ? 'bg-amber-500/10 border-amber-500/30' :
                    'bg-slate-800/50 border-slate-700'
                  }`}>
                    <div className="flex items-center space-x-2">
                      {ollamaStatus === 'online' && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                      {ollamaStatus === 'offline' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
                      {ollamaStatus === 'checking' && <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" />}
                      <span className="text-xs font-medium text-slate-300">
                        {ollamaStatus === 'online' ? 'Ollama is running and reachable' :
                         ollamaStatus === 'offline' ? 'Ollama not detected — start it with: ollama serve' :
                         'Checking connection...'}
                      </span>
                    </div>
                    <button
                      onClick={checkOllama}
                      disabled={checking}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                    >
                      Retry
                    </button>
                  </div>

                  {ollamaStatus === 'offline' && (
                    <div className="text-xs text-slate-500 px-1 space-y-1">
                      <p>Don't have Ollama? <span className="text-indigo-400 cursor-pointer" onClick={() => (window as any).nexora?.shell.openExternal('https://ollama.com')}>Download from ollama.com →</span></p>
                      <p className="font-mono bg-slate-900/60 px-3 py-2 rounded-lg text-slate-300">
                        # After installing, run:<br />
                        ollama serve<br />
                        ollama pull llama3
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {step === 'model' && (
              <motion.div
                key="model"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                    <Cpu className="w-5 h-5 text-violet-400" />
                    <span>Choose Your Default Model</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Select the model Nexora will use for conversations. You can always switch later.</p>
                </div>

                <div className="space-y-2">
                  {(availableModels.length > 0 ? availableModels : ['llama3:latest', 'phi3:latest', 'mistral:latest', 'qwen2:latest']).map(m => (
                    <label
                      key={m}
                      className={`flex items-center space-x-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                        selectedModel === m
                          ? 'bg-indigo-600/20 border-indigo-500/40 shadow-sm shadow-indigo-500/10'
                          : 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name="model"
                        value={m}
                        checked={selectedModel === m}
                        onChange={() => setSelectedModel(m)}
                        className="accent-indigo-500"
                      />
                      <span className="text-sm font-mono text-slate-200">{m}</span>
                      {availableModels.includes(m) && (
                        <span className="ml-auto text-xs text-emerald-400 font-medium">Installed</span>
                      )}
                    </label>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 'ready' && (
              <motion.div
                key="ready"
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-6 space-y-5 text-center"
              >
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-xl shadow-indigo-500/30"
                >
                  <Sparkles className="w-10 h-10 text-white" />
                </motion.div>
                <div>
                  <h2 className="text-2xl font-bold text-white">You're all set!</h2>
                  <p className="text-sm text-slate-400 mt-2">
                    Nexora is ready. Your AI workspace is fully local, private, and waiting.
                  </p>
                </div>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>Selected model: <span className="text-indigo-300 font-mono">{selectedModel}</span></p>
                  <p>All data stored in your local app directory</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer nav */}
        <div className="px-8 pb-8 flex items-center justify-between">
          <button
            onClick={() => {
              const prevIdx = currentIdx - 1;
              if (prevIdx >= 0) setStep(steps[prevIdx].id);
            }}
            className={`text-sm text-slate-400 hover:text-slate-200 transition-colors ${currentIdx === 0 ? 'invisible' : ''}`}
          >
            ← Back
          </button>

          <button
            onClick={() => {
              if (step === 'ready') {
                handleComplete();
              } else {
                const nextIdx = currentIdx + 1;
                if (nextIdx < steps.length) setStep(steps[nextIdx].id);
              }
            }}
            className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 transition-all active:scale-[0.98]"
          >
            <span>{step === 'ready' ? 'Launch Nexora' : 'Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
