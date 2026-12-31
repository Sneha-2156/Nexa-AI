import React, { useState, useEffect } from 'react';
import { Upload, Database, FileText, Trash2, Search, Sparkles, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { api } from '../../services/api';

export const KnowledgeVault: React.FC = () => {
  const { documents, fetchDocuments } = useStore();
  const [uploading, setUploading] = useState(false);
  const [reindexing, setReindexing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [vaultWarning, setVaultWarning] = useState<string | null>(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);

    for (let i = 0; i < files.length; i++) {
      try {
        const res = await api.uploadDocument(files[i]);
        setVaultWarning(res?.warning || null);
      } catch (err) {
        console.error('Failed to upload document:', err);
      }
    }
    await fetchDocuments();
    setUploading(false);
  };

  const handleReindex = async () => {
    setReindexing(true);
    try {
      const res = await api.reindexVault();
      setVaultWarning(res.warning || null);
      await fetchDocuments();
    } catch (err: any) {
      setVaultWarning(err?.message || 'Failed to re-index documents.');
    } finally {
      setReindexing(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this document from Knowledge Vault?')) return;
    await api.deleteDocument(id);
    fetchDocuments();
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await api.searchVault(searchQuery.trim());
      setSearchResults(res.results || []);
      setVaultWarning(res.warning || null);
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="flex-1 h-[calc(100vh-3.5rem)] overflow-y-auto p-8 space-y-8 bg-transparent">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
            <Database className="w-6 h-6 text-emerald-400" />
            <span>My Knowledge Vault</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Local Vector Storage & Retrieval-Augmented Generation (RAG). All document embeddings stay strictly on your machine.
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <button
            type="button"
            onClick={handleReindex}
            disabled={reindexing || documents.length === 0}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 text-violet-300 border border-violet-400/25 text-xs font-medium disabled:opacity-40 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${reindexing ? 'animate-spin' : ''}`} />
            <span>{reindexing ? 'Re-indexing...' : 'Re-index All'}</span>
          </button>

          <div className="text-right">
            <div className="text-sm font-semibold text-emerald-400">{documents.length} Indexed Files</div>
            <div className="text-[11px] text-slate-500">Embedding: nomic-embed-text</div>
          </div>
        </div>
      </div>

      {vaultWarning && (
        <div className="flex items-center space-x-2.5 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{vaultWarning}</span>
        </div>
      )}

      {/* Grid: Upload & Search */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Dropzone Upload */}
        <div className="glass-panel p-6 rounded-2xl border border-dashed border-slate-700/80 hover:border-emerald-500/50 transition-colors flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Upload className={`w-6 h-6 ${uploading ? 'animate-bounce' : ''}`} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Upload Documents to Vault</h3>
            <p className="text-xs text-slate-400 mt-1">Supports PDF, DOCX, TXT, CSV, Code files</p>
          </div>
          <label className="cursor-pointer px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/20 transition-all active:scale-95">
            <span>{uploading ? 'Processing & Vectorizing...' : 'Select Files'}</span>
            <input
              type="file"
              onChange={handleFileUpload}
              className="hidden"
              multiple
              accept=".pdf,.docx,.txt,.csv,.py,.js,.ts,.json"
            />
          </label>
        </div>

        {/* Vector Semantic Search Sandbox */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Vector Search Simulator</span>
          </h3>
          <form onSubmit={handleSearch} className="flex space-x-2">
            <input
              type="text"
              placeholder="Query vector database..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="flex-1 glass-input text-xs rounded-xl px-3 py-2.5 text-white outline-none"
            />
            <button
              type="submit"
              disabled={searching}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-all"
            >
              {searching ? 'Searching...' : 'Search'}
            </button>
          </form>

          {searchResults.length > 0 && (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              <span className="text-[11px] text-slate-400 font-mono uppercase">Top Vector Matches:</span>
              {searchResults.map((res, i) => (
                <div key={i} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between text-[11px] text-emerald-300 font-semibold">
                    <span>{res.filename}</span>
                    <span>Similarity: {(res.score * 100).toFixed(1)}%</span>
                  </div>
                  <p className="text-slate-400 text-[11px] line-clamp-2">{res.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Document Library Table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800/60 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Indexed Documents ({documents.length})</h3>
        </div>

        {documents.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No documents indexed in your vault yet. Upload files above to get started!
          </div>
        ) : (
          <div className="divide-y divide-slate-800/40">
            {documents.map((doc) => (
              <div key={doc.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-800/30 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-slate-200">{doc.filename}</h4>
                    <div className="flex items-center space-x-3 text-[11px] text-slate-400 mt-0.5">
                      <span>Type: <strong className="uppercase">{doc.file_type}</strong></span>
                      <span>•</span>
                      <span>Chunks: <strong className="text-indigo-400">{doc.chunk_count}</strong></span>
                      <span>•</span>
                      <span>Size: {(doc.file_size / 1024).toFixed(1)} KB</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px] font-medium border border-emerald-500/20">
                    <CheckCircle className="w-3 h-3" />
                    <span>Indexed</span>
                  </span>
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete Document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
