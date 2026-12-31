import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from './store/useStore';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ChatArea } from './components/Chat/ChatArea';
import { KnowledgeVault } from './components/Knowledge/KnowledgeVault';
import { MemoryDashboard } from './components/Memory/MemoryDashboard';
import { AgentHub } from './components/Agents/AgentHub';
import { WorkspaceView } from './components/Workspace/WorkspaceView';
import { DevModeView } from './components/Developer/DevModeView';
import { SettingsModal } from './components/Settings/SettingsModal';
import { VoiceModal } from './components/Voice/VoiceModal';

export const App: React.FC = () => {
  const { 
    activeTab, 
    fetchModels, 
    fetchConversations, 
    fetchFolders, 
    fetchDocuments, 
    fetchMemories, 
    fetchAgents 
  } = useStore();

  useEffect(() => {
    fetchModels();
    fetchConversations();
    fetchFolders();
    fetchDocuments();
    fetchMemories();
    fetchAgents();
  }, []);

  return (
    <div className="relative flex h-screen w-screen overflow-hidden bg-background text-zinc-900 dark:text-zinc-200 transition-colors duration-200">
      {/* Soft cosmic aurora wash */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-44 left-1/3 w-[34rem] h-[34rem] rounded-full bg-violet-600/[0.07] blur-[140px]" />
        <div className="absolute -bottom-44 right-1/4 w-[28rem] h-[28rem] rounded-full bg-purple-400/[0.05] blur-[130px]" />
      </div>

      {/* Floating Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        <Header />

        <main className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full flex flex-col overflow-hidden"
            >
              {activeTab === 'chat' && <ChatArea />}
              {activeTab === 'knowledge' && <KnowledgeVault />}
              {activeTab === 'memory' && <MemoryDashboard />}
              {activeTab === 'agents' && <AgentHub />}
              {activeTab === 'workspace' && <WorkspaceView />}
              {activeTab === 'dev' && <DevModeView />}
              {activeTab === 'settings' && <SettingsModal />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Hands-free Voice Modal */}
      <VoiceModal />
    </div>
  );
};

export default App;
