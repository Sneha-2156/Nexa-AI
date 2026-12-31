import React, { useEffect, useRef } from 'react';
import { Mic, X, Sparkles } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useSpeech } from '../../hooks/useSpeech';

export const VoiceModal: React.FC = () => {
  const { isVoiceModalOpen, setVoiceModalOpen, sendMessageStream, currentMessages, isStreaming } = useStore();
  const { isListening, transcript, setTranscript, startListening, stopListening, isSpeaking, speak, stopSpeaking } = useSpeech();
  const lastSpokenIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (isVoiceModalOpen) {
      startListening();
    } else {
      stopListening();
      stopSpeaking();
      lastSpokenIdRef.current = null;
    }
  }, [isVoiceModalOpen]);

  useEffect(() => {
    if (!isListening && transcript.trim()) {
      sendMessageStream(transcript.trim());
      setTranscript('');
    }
  }, [isListening, transcript]);

  // Read last assistant message once streaming finishes
  const lastMsg = currentMessages[currentMessages.length - 1];
  useEffect(() => {
    if (
      isVoiceModalOpen &&
      !isStreaming &&
      lastMsg &&
      lastMsg.role === 'assistant' &&
      lastMsg.content &&
      lastSpokenIdRef.current !== lastMsg.id
    ) {
      lastSpokenIdRef.current = lastMsg.id;
      speak(lastMsg.content);
    }
  }, [lastMsg?.id, lastMsg?.content, isStreaming, isVoiceModalOpen]);

  if (!isVoiceModalOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-xl flex flex-col items-center justify-between p-8 z-50">
      {/* Top Close */}
      <div className="w-full flex justify-between items-center max-w-2xl">
        <div className="flex items-center space-x-2 text-violet-300 font-medium text-sm">
          <Sparkles className="w-4 h-4" />
          <span>Nexa AI Voice Mode</span>
        </div>
        <button
          onClick={() => setVoiceModalOpen(false)}
          className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Central Visualizer */}
      <div className="flex flex-col items-center space-y-6">
        <div className="relative flex items-center justify-center">
          <div className={`w-36 h-36 rounded-full bg-gradient-to-br from-violet-500/80 via-purple-600/70 to-zinc-900 border border-white/15 flex items-center justify-center shadow-[0_0_50px_rgba(139,92,246,0.3)] transition-all ${
            isListening ? 'scale-110' : isSpeaking ? 'scale-105' : ''
          }`}>
            <Mic className="w-14 h-14 text-zinc-100" />
          </div>

          {isListening && (
            <div className="absolute inset-0 rounded-full border border-violet-400/35 animate-ping" />
          )}
        </div>

        <div className="text-center space-y-2 max-w-md">
          <h3 className="text-lg font-semibold text-zinc-100">
            {isListening ? 'Listening...' : isSpeaking ? 'Speaking...' : isStreaming ? 'Thinking...' : 'Ready'}
          </h3>
          <p className="text-xs text-zinc-400 italic">
            {transcript || (lastMsg?.role === 'assistant' ? lastMsg.content.slice(0, 120) + '...' : 'Speak naturally into your microphone...')}
          </p>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center space-x-3">
        <button
          onClick={isListening ? stopListening : startListening}
          className={`px-6 py-2.5 rounded-xl text-xs font-medium transition-all ${
            isListening
              ? 'bg-rose-500/20 text-rose-200 border border-rose-500/35'
              : 'bg-violet-600/90 text-white hover:bg-violet-500 border border-violet-400/25'
          }`}
        >
          {isListening ? 'Stop Mic' : 'Start Mic'}
        </button>

        <button
          onClick={() => setVoiceModalOpen(false)}
          className="px-6 py-2.5 rounded-xl bg-white/[0.06] text-zinc-300 text-xs font-medium hover:bg-white/[0.1] border border-white/[0.08]"
        >
          Exit Voice Mode
        </button>
      </div>
    </div>
  );
};
