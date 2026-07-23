import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, User, Copy, Check, Volume2, FileText, Sparkles } from 'lucide-react';
import { Message } from '../../types';
import { useSpeech } from '../../hooks/useSpeech';

interface MessageItemProps {
  message: Message;
}

export const MessageItem: React.FC<MessageItemProps> = ({ message }) => {
  const [copied, setCopied] = useState(false);
  const { speak, isSpeaking, stopSpeaking } = useSpeech();
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeech = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speak(message.content);
    }
  };

  return (
    <div className={`py-4 px-6 flex space-x-4 transition-colors ${isUser ? 'bg-transparent' : 'bg-slate-900/30 border-y border-slate-800/40'}`}>
      {/* Avatar */}
      <div className="flex-shrink-0">
        {isUser ? (
          <div className="w-8 h-8 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-bold text-xs">
            <User className="w-4 h-4" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Message Body */}
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-300">
              {isUser ? 'You' : 'Nexora AI'}
            </span>
            {message.model_used && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                {message.model_used}
              </span>
            )}
          </div>

          {!isUser && (
            <div className="flex items-center space-x-2">
              <button
                onClick={handleSpeech}
                className={`p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ${isSpeaking ? 'text-indigo-400 animate-pulse' : ''}`}
                title="Read Aloud"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Copy Message"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="markdown-body text-sm text-slate-200 leading-relaxed">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content || '...'}
          </ReactMarkdown>
        </div>

        {/* Source Citations */}
        {message.sources && message.sources.length > 0 && (
          <div className="pt-2 border-t border-slate-800/60 space-y-1">
            <div className="text-[11px] font-semibold text-slate-400 flex items-center space-x-1">
              <FileText className="w-3 h-3 text-indigo-400" />
              <span>Retrieved Vault Sources:</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {message.sources.map((src, idx) => (
                <div
                  key={idx}
                  className="glass-panel px-2.5 py-1.5 rounded-lg text-[11px] border border-slate-700/60 max-w-xs space-y-0.5"
                >
                  <div className="font-medium text-indigo-300 truncate">[Source {src.source_id}] {src.filename}</div>
                  <div className="text-slate-400 line-clamp-2 text-[10px]">{src.text}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
