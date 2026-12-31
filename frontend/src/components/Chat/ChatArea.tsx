import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Paperclip, Sparkles, Download, Square, Bot, FileCode, AlertTriangle } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { MessageItem } from './MessageItem';
import { useSpeech } from '../../hooks/useSpeech';

export const ChatArea: React.FC = () => {
  const { 
    currentMessages, 
    sendMessageStream, 
    isStreaming, 
    agents, 
    activeAgentId, 
    setActiveAgentId,
    uploadDocument,
    fetchDocuments,
    ragWarning,
    setRagWarning
  } = useStore();

  const [input, setInput] = useState('');
  const [fileUploading, setFileUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { isListening, transcript, startListening, stopListening } = useSpeech();

  useEffect(() => {
    if (transcript) {
      setInput(prev => prev + (prev ? ' ' : '') + transcript);
    }
  }, [transcript]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages, isStreaming]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    sendMessageStream(input.trim());
    setInput('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileUploading(true);
    try {
      await uploadDocument(file);
      await fetchDocuments();
      alert(`File '${file.name}' indexed into Knowledge Vault! RAG search is active.`);
    } catch (err) {
      alert('Failed to index file into Knowledge Vault.');
    } finally {
      setFileUploading(false);
    }
  };

  const exportChat = (format: 'markdown' | 'json') => {
    let dataStr = '';
    let fileName = `nexa-chat-${Date.now()}`;

    if (format === 'json') {
      dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentMessages, null, 2));
      fileName += '.json';
    } else {
      const mdContent = currentMessages.map(m => `### ${m.role.toUpperCase()} (${m.timestamp})\n${m.content}\n`).join('\n---\n\n');
      dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(mdContent);
      fileName += '.md';
    }

    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", fileName);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const currentAgent = agents.find(a => a.id === activeAgentId);

  return (
    <div className="flex-1 h-[calc(100vh-3.5rem)] flex flex-col justify-between relative bg-transparent">
      {/* Top Banner & Export Actions */}
      <div className="px-6 py-2.5 border-b border-white/[0.05] flex items-center justify-between z-10">
        <div className="flex items-center space-x-3">
          {currentAgent ? (
            <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/25 text-xs text-violet-200">
              <Bot className="w-3.5 h-3.5 text-violet-300" />
              <span>{currentAgent.name}</span>
              <button 
                onClick={() => setActiveAgentId(null)}
                className="ml-1 text-zinc-400 hover:text-zinc-100 font-bold"
              >
                ×
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2 text-xs text-zinc-400">
              <Sparkles className="w-3.5 h-3.5 text-violet-300" />
              <span>Nexa AI</span>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => exportChat('markdown')}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] text-[11px] text-zinc-400 hover:text-zinc-200 border border-white/[0.06] transition-colors"
            title="Export Chat as Markdown"
          >
            <Download className="w-3 h-3" />
            <span>MD</span>
          </button>
          <button
            onClick={() => exportChat('json')}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] text-[11px] text-zinc-400 hover:text-zinc-200 border border-white/[0.06] transition-colors"
            title="Export Chat as JSON"
          >
            <FileCode className="w-3 h-3" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* RAG Warning Banner */}
      {ragWarning && (
        <div className="mx-6 mt-3 flex items-center justify-between px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{ragWarning}</span>
          </div>
          <button onClick={() => setRagWarning(null)} className="text-amber-300/80 hover:text-amber-200 ml-3">×</button>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto py-6">
        {currentMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 space-y-8 max-w-2xl mx-auto">
            <div className="relative">
              <div className="absolute -inset-3 rounded-3xl bg-violet-500/20 blur-2xl opacity-60" />
              <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/90 via-purple-600/80 to-zinc-800 flex items-center justify-center border border-white/15 shadow-[0_8px_32px_rgba(139,92,246,0.25)]">
                <Sparkles className="w-6 h-6 text-zinc-100" />
              </div>
            </div>
            <div className="space-y-2.5">
              <h2 className="text-2xl font-semibold tracking-tight bg-gradient-to-b from-zinc-900 via-zinc-700 to-zinc-500 dark:from-zinc-50 dark:via-zinc-200 dark:to-zinc-400 bg-clip-text text-transparent">
                How can Nexa assist you?
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
                Private, local-first intelligence. Converse, query your Knowledge Vault, or invoke specialized agents.
              </p>
            </div>
            
            {/* Starter Prompts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              {[
                { title: "Project Synthesis", prompt: "Summarize our latest team project goals" },
                { title: "Systems & Async", prompt: "Explain python async execution in simple terms" },
                { title: "Executive Writing", prompt: "Draft a professional cover letter for AI engineer" },
                { title: "Code Review", prompt: "Review code snippet for potential memory leaks" }
              ].map((starter, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(starter.prompt);
                  }}
                  className="group glass-panel p-4 rounded-2xl text-left hover:border-violet-400/40 dark:hover:border-violet-400/30 hover:bg-white/90 dark:hover:bg-white/[0.04] transition-all duration-200"
                >
                  <div className="text-[11px] font-medium text-violet-600 dark:text-violet-300/90 group-hover:text-violet-700 dark:group-hover:text-violet-200 mb-1">
                    {starter.title}
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 leading-relaxed">
                    {starter.prompt}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          currentMessages.map((msg) => (
            <MessageItem key={msg.id} message={msg} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Floating Composer */}
      <div className="px-6 pb-5 pt-2">
        <form onSubmit={handleSend} className="max-w-3xl mx-auto space-y-2">
          <div className="relative flex items-center">
            {/* Upload File Button */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept=".pdf,.docx,.txt,.csv,.py,.js,.json"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={fileUploading}
              className="absolute left-3.5 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05] transition-colors"
              title="Attach Document to Knowledge Vault"
            >
              <Paperclip className={`w-4 h-4 ${fileUploading ? 'animate-spin text-violet-400' : ''}`} />
            </button>

            {/* Input Textarea */}
            <input
              type="text"
              placeholder={isListening ? "Listening..." : "Message Nexa AI..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full glass-input text-[13px] rounded-2xl pl-11 pr-24 py-3.5 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 outline-none"
            />

            {/* Right Mic & Send Buttons */}
            <div className="absolute right-3 flex items-center space-x-1.5">
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={`p-2 rounded-xl transition-all ${
                  isListening 
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse' 
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05]'
                }`}
                title={isListening ? "Stop Listening" : "Speak Input"}
              >
                <Mic className="w-4 h-4" />
              </button>

              <button
                type="submit"
                disabled={!input.trim() || isStreaming}
                className="p-2 rounded-xl bg-violet-600/90 hover:bg-violet-500 text-zinc-50 disabled:opacity-35 disabled:cursor-not-allowed border border-violet-400/25 shadow-[0_4px_14px_rgba(139,92,246,0.25)] transition-all active:scale-95"
              >
                {isStreaming ? <Square className="w-4 h-4 animate-pulse" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-zinc-600 px-2">
            <span>Enter to send · Supports PDF, DOCX, TXT, CSV</span>
            <span>Local-First</span>
          </div>
        </form>
      </div>
    </div>
  );
};
