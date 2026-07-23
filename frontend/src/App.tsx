import React, { useEffect } from 'react';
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
    <div className="flex h-screen w-screen overflow-hidden bg-[#0b0f19]">
      {/* Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />

        <main className="flex-1 overflow-hidden relative">
          {activeTab === 'chat' && <ChatArea />}
          {activeTab === 'knowledge' && <KnowledgeVault />}
          {activeTab === 'memory' && <MemoryDashboard />}
          {activeTab === 'agents' && <AgentHub />}
          {activeTab === 'workspace' && <WorkspaceView />}
          {activeTab === 'dev' && <DevModeView />}
          {activeTab === 'settings' && <SettingsModal />}
        </main>
      </div>

      {/* Hands-free Voice Modal */}
      <VoiceModal />
    </div>
  );
};

export default App;
