import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Paperclip, Sparkles, Download, RefreshCw, Square, Bot, FileCode } from 'lucide-react';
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
    fetchDocuments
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
    let fileName = `nexora-chat-${Date.now()}`;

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
    <div className="flex-1 h-[calc(100vh-3.5rem)] flex flex-col justify-between relative bg-[#0b0f19]">
      {/* Top Banner & Export Actions */}
      <div className="px-6 py-2 border-b border-slate-800/40 bg-slate-900/40 flex items-center justify-between z-10">
        <div className="flex items-center space-x-3">
          {currentAgent ? (
            <div className="flex items-center space-x-2 px-3 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-xs text-indigo-300">
              <Bot className="w-3.5 h-3.5" />
              <span>Active Agent: <strong>{currentAgent.name}</strong></span>
              <button 
                onClick={() => setActiveAgentId(null)}
                className="ml-1 text-slate-400 hover:text-white font-bold"
              >
                ×
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Standard Nexora Assistant</span>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => exportChat('markdown')}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-800/60 hover:bg-slate-800 text-xs text-slate-300 border border-slate-700/50"
            title="Export Chat as Markdown"
          >
            <Download className="w-3 h-3" />
            <span>Export MD</span>
          </button>
          <button
            onClick={() => exportChat('json')}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-800/60 hover:bg-slate-800 text-xs text-slate-300 border border-slate-700/50"
            title="Export Chat as JSON"
          >
            <FileCode className="w-3 h-3" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-2 py-4">
        {currentMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-xl shadow-indigo-500/20">
              <Sparkles className="w-8 h-8 text-white animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100">Welcome to Nexora AI OS</h2>
              <p className="text-xs text-slate-400 mt-1">
                Your privacy-first, local AI workstation. Ask questions, upload documents into your knowledge vault, or launch specialized agents.
              </p>
            </div>
            
            {/* Starter Prompts */}
            <div className="grid grid-cols-2 gap-2 w-full pt-2">
              {[
                "Summarize our latest team project goals",
                "Explain python async execution in simple terms",
                "Draft a professional cover letter for AI engineer",
                "Review code snippet for potential memory leaks"
              ].map((starter, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(starter);
                  }}
                  className="glass-panel p-3 rounded-xl text-left text-xs text-slate-300 hover:border-indigo-500/40 hover:text-white transition-all"
                >
                  "{starter}"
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

      {/* Input Form Bar */}
      <div className="p-4 border-t border-slate-800/40 glass-panel">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto space-y-2">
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
              className="absolute left-3 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Attach Document to Knowledge Vault"
            >
              <Paperclip className={`w-4 h-4 ${fileUploading ? 'animate-spin text-indigo-400' : ''}`} />
            </button>

            {/* Input Textarea */}
            <input
              type="text"
              placeholder={isListening ? "Listening to your voice..." : "Ask Nexora anything (Markdown, Code, RAG Search)..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full glass-input text-sm rounded-2xl pl-10 pr-24 py-3.5 text-white placeholder-slate-500 outline-none"
            />

            {/* Right Mic & Send Buttons */}
            <div className="absolute right-3 flex items-center space-x-1.5">
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={`p-2 rounded-xl transition-all ${
                  isListening 
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                title={isListening ? "Stop Listening" : "Speak Input"}
              >
                <Mic className="w-4 h-4" />
              </button>

              <button
                type="submit"
                disabled={!input.trim() || isStreaming}
                className="p-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20 transition-all active:scale-95"
              >
                {isStreaming ? <Square className="w-4 h-4 animate-pulse" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
          
          <div className="flex items-center justify-between text-[11px] text-slate-500 px-2">
            <span>Press Enter to send. Supports PDF, DOCX, TXT, CSV RAG indexing.</span>
            <span>100% Local Execution</span>
          </div>
        </form>
      </div>
    </div>
  );
};
