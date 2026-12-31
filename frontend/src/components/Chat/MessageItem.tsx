import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Volume2, FileText, Sparkles, User } from 'lucide-react';
import { motion } from 'framer-motion';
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
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className={`group py-6 px-6 transition-colors ${
        isUser
          ? 'bg-transparent'
          : 'bg-zinc-900/[0.025] dark:bg-white/[0.015] border-y border-zinc-200/70 dark:border-white/[0.04]'
      }`}
    >
      <div className="max-w-3xl mx-auto flex space-x-4">
      {/* Avatar */}
      <div className="flex-shrink-0">
        {isUser ? (
          <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-zinc-300 text-xs">
            <User className="w-4 h-4" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500/90 via-purple-600/80 to-zinc-800 border border-white/15 flex items-center justify-center text-zinc-100 shadow-[0_4px_14px_rgba(139,92,246,0.2)]">
            <Sparkles className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Message Body */}
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {isUser ? 'You' : 'Nexa AI'}
            </span>
            {message.model_used && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.04] text-zinc-400 border border-white/[0.07]">
                {message.model_used}
              </span>
            )}
          </div>

          {!isUser && (
            <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={handleSpeech}
                className={`p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition-colors ${isSpeaking ? 'text-violet-300 animate-pulse' : ''}`}
                title="Read Aloud"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition-colors"
                title="Copy Message"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-violet-300" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="markdown-body text-[13.5px] text-zinc-800 dark:text-zinc-200 leading-relaxed">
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
    </motion.div>
  );
};
