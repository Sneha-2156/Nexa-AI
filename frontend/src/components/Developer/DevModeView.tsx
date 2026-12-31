import React, { useState } from 'react';
import { Code, Folder, Globe, Play, Sparkles, Server } from 'lucide-react';
import { api } from '../../services/api';

export const DevModeView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'analyzer' | 'apitester'>('analyzer');

  // Repo analyzer state
  const [repoPath, setRepoPath] = useState('.');
  const [analyzing, setAnalyzing] = useState(false);
  const [repoData, setRepoData] = useState<any>(null);

  // API Tester state
  const [apiUrl, setApiUrl] = useState('https://api.github.com/zen');
  const [apiMethod, setApiMethod] = useState('GET');
  const [apiBody, setApiBody] = useState('{}');
  const [testingApi, setTestingApi] = useState(false);
  const [apiResponse, setApiResponse] = useState<any>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnalyzing(true);
    try {
      const res = await api.analyzeRepo(repoPath);
      setRepoData(res);
    } catch (e: any) {
      setRepoData({ error: e.message });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleTestApi = async (e: React.FormEvent) => {
    e.preventDefault();
    setTestingApi(true);
    try {
      let parsedBody = {};
      if (apiMethod !== 'GET' && apiBody) {
        parsedBody = JSON.parse(apiBody);
      }
      const res = await api.testApi(apiUrl, apiMethod, {}, parsedBody);
      setApiResponse(res);
    } catch (e: any) {
      setApiResponse({ error: e.message });
    } finally {
      setTestingApi(false);
    }
  };

  return (
    <div className="flex-1 h-[calc(100vh-3.5rem)] flex flex-col bg-transparent">
      {/* Sub Header */}
      <div className="px-6 py-3 border-b border-slate-800/40 glass-panel flex items-center justify-between">
        <div className="flex items-center space-x-2 text-sm font-semibold text-white">
          <Code className="w-5 h-5 text-cyan-400" />
          <span>Nexa AI Developer Studio</span>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => setActiveTab('analyzer')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium ${
              activeTab === 'analyzer' ? 'bg-cyan-600/20 text-cyan-300 border border-cyan-500/30' : 'text-slate-400'
            }`}
          >
            <Folder className="w-3.5 h-3.5" />
            <span>Repo Structural Analyzer</span>
          </button>
          <button
            onClick={() => setActiveTab('apitester')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium ${
              activeTab === 'apitester' ? 'bg-cyan-600/20 text-cyan-300 border border-cyan-500/30' : 'text-slate-400'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>API Proxy Tester</span>
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'analyzer' ? (
          <div className="max-w-4xl mx-auto space-y-6">
            <form onSubmit={handleAnalyze} className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-sm font-semibold text-white">Local / GitHub Repo Analyzer</h3>
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Path to codebase directory (e.g. . or ./backend)"
                  value={repoPath}
                  onChange={e => setRepoPath(e.target.value)}
                  className="flex-1 glass-input text-xs rounded-xl px-4 py-2.5 text-white outline-none"
                />
                <button
                  type="submit"
                  disabled={analyzing}
                  className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded-xl"
                >
                  {analyzing ? 'Scanning...' : 'Analyze Directory'}
                </button>
              </div>
            </form>

            {repoData && (
              <div className="glass-panel p-6 rounded-2xl space-y-4">
                {repoData.error ? (
                  <div className="text-rose-400 text-xs">{repoData.error}</div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4 border-b border-slate-800 pb-4">
                      <div>
                        <span className="text-xs text-slate-400">Total Files</span>
                        <div className="text-lg font-bold text-cyan-400">{repoData.total_files}</div>
                      </div>
                      <div>
                        <span className="text-xs text-slate-400">Total Subdirectories</span>
                        <div className="text-lg font-bold text-indigo-400">{repoData.total_directories}</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-slate-300">File Tree Sample:</span>
                      <div className="p-4 rounded-xl bg-slate-950 font-mono text-xs text-slate-300 max-h-80 overflow-y-auto space-y-1">
                        {repoData.sample_tree.map((f: any, idx: number) => (
                          <div key={idx} className="flex justify-between hover:text-white">
                            <span>📄 {f.path}</span>
                            <span className="text-slate-500 font-mono">{f.extension || 'file'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-6">
            <form onSubmit={handleTestApi} className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-sm font-semibold text-white">Postman-Style API Endpoint Tester</h3>
              
              <div className="flex space-x-2">
                <select
                  value={apiMethod}
                  onChange={e => setApiMethod(e.target.value)}
                  className="glass-input text-xs rounded-xl px-3 py-2.5 bg-slate-900 text-cyan-300 font-bold outline-none"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PATCH">PATCH</option>
                  <option value="DELETE">DELETE</option>
                </select>

                <input
                  type="text"
                  placeholder="URL endpoint (e.g. /api/v1/models/)"
                  value={apiUrl}
                  onChange={e => setApiUrl(e.target.value)}
                  className="flex-1 glass-input text-xs rounded-xl px-4 py-2.5 text-white outline-none"
                />

                <button
                  type="submit"
                  disabled={testingApi}
                  className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded-xl"
                >
                  {testingApi ? 'Sending...' : 'Send Request'}
                </button>
              </div>

              {apiMethod !== 'GET' && (
                <div>
                  <label className="text-xs text-slate-400 block mb-1">JSON Payload Body</label>
                  <textarea
                    rows={4}
                    value={apiBody}
                    onChange={e => setApiBody(e.target.value)}
                    className="w-full glass-input text-xs rounded-xl p-3 font-mono text-cyan-300 outline-none bg-slate-950"
                  />
                </div>
              )}
            </form>

            {apiResponse && (
              <div className="glass-panel p-6 rounded-2xl space-y-3">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-400">Response Status:</span>
                  <span className={`px-2 py-0.5 rounded font-bold ${apiResponse.is_success ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                    {apiResponse.status_code || 500}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 font-mono text-xs text-slate-200 overflow-x-auto">
                  <pre>{JSON.stringify(apiResponse.body || apiResponse, null, 2)}</pre>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
