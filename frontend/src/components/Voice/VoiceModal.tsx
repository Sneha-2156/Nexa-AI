import React, { useEffect } from 'react';
import { Mic, X, Volume2, Sparkles } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useSpeech } from '../../hooks/useSpeech';

export const VoiceModal: React.FC = () => {
  const { isVoiceModalOpen, setVoiceModalOpen, sendMessageStream, currentMessages } = useStore();
  const { isListening, transcript, setTranscript, startListening, stopListening, isSpeaking, speak, stopSpeaking } = useSpeech();

  useEffect(() => {
    if (isVoiceModalOpen) {
      startListening();
    } else {
      stopListening();
      stopSpeaking();
    }
  }, [isVoiceModalOpen]);

  useEffect(() => {
    if (!isListening && transcript.trim()) {
      sendMessageStream(transcript.trim());
      setTranscript('');
    }
  }, [isListening, transcript]);

  // Read last assistant message automatically
  const lastMsg = currentMessages[currentMessages.length - 1];
  useEffect(() => {
    if (isVoiceModalOpen && lastMsg && lastMsg.role === 'assistant' && lastMsg.content) {
      speak(lastMsg.content);
    }
  }, [lastMsg?.content, isVoiceModalOpen]);

  if (!isVoiceModalOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-between p-8 z-50">
      {/* Top Close */}
      <div className="w-full flex justify-between items-center max-w-2xl">
        <div className="flex items-center space-x-2 text-cyan-300 font-bold text-sm">
          <Sparkles className="w-4 h-4" />
          <span>Nexa AI Hands-Free Voice Assistant</span>
        </div>
        <button
          onClick={() => setVoiceModalOpen(false)}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Central Visualizer */}
      <div className="flex flex-col items-center space-y-6">
        <div className="relative flex items-center justify-center">
          <div className={`w-40 h-40 rounded-full bg-gradient-to-tr from-cyan-600 via-indigo-600 to-violet-600 flex items-center justify-center shadow-2xl transition-all ${
            isListening ? 'scale-110 shadow-cyan-500/50 animate-pulse' : isSpeaking ? 'scale-105 shadow-violet-500/50' : ''
          }`}>
            <Mic className="w-16 h-16 text-white" />
          </div>

          {/* Glowing rings */}
          <div className="absolute inset-0 rounded-full border-2 border-cyan-400/30 animate-ping" />
        </div>

        <div className="text-center space-y-2 max-w-md">
          <h3 className="text-lg font-bold text-white">
            {isListening ? "Listening..." : isSpeaking ? "Speaking..." : "Processing response..."}
          </h3>
          <p className="text-xs text-slate-400 italic">
            {transcript || (lastMsg?.role === 'assistant' ? lastMsg.content.slice(0, 120) + '...' : "Speak naturally into your microphone...")}
          </p>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center space-x-4">
        <button
          onClick={isListening ? stopListening : startListening}
          className={`px-6 py-3 rounded-2xl text-xs font-bold transition-all ${
            isListening ? 'bg-rose-600 text-white' : 'bg-cyan-600 text-white hover:bg-cyan-500'
          }`}
        >
          {isListening ? 'Stop Mic' : 'Start Mic'}
        </button>

        <button
          onClick={() => setVoiceModalOpen(false)}
          className="px-6 py-3 rounded-2xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
        >
          Exit Voice Mode
        </button>
      </div>
    </div>
  );
};
