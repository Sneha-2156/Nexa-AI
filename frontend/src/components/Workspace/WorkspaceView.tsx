import React, { useState, useEffect } from 'react';
import { Briefcase, FileText, PenTool, Terminal, CheckSquare, Plus, Play, Sparkles, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { api } from '../../services/api';
import { NoteItem, TaskItem } from '../../types';

export const WorkspaceView: React.FC = () => {
  const [subTab, setSubTab] = useState<'notes' | 'writer' | 'playground' | 'tasks'>('notes');

  // Notes state
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [selectedNote, setSelectedNote] = useState<NoteItem | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  // Writer state
  const [writerTemplate, setWriterTemplate] = useState('email');
  const [writerTopic, setWriterTopic] = useState('');
  const [writerTone, setWriterTone] = useState('professional');
  const [writerPrompt, setWriterPrompt] = useState('');

  // Playground state
  const [code, setCode] = useState(`def fibonacci(n):\n    a, b = 0, 1\n    result = []\n    for _ in range(n):\n        result.append(a)\n        a, b = b, a + b\n    return result\n\nprint("Fibonacci Series (First 10):", fibonacci(10))`);
  const [codeOutput, setCodeOutput] = useState<any>(null);
  const [runningCode, setRunningCode] = useState(false);

  // Tasks state
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  useEffect(() => {
    loadNotes();
    loadTasks();
  }, []);

  const loadNotes = async () => {
    const data = await api.getNotes();
    setNotes(data);
    if (data.length > 0 && !selectedNote) {
      setSelectedNote(data[0]);
      setNoteTitle(data[0].title);
      setNoteContent(data[0].content);
    }
  };

  const loadTasks = async () => {
    const data = await api.getTasks();
    setTasks(data);
  };

  const handleSaveNote = async () => {
    if (!selectedNote) {
      const newN = await api.createNote(noteTitle || 'Untitled Note', noteContent);
      setNotes([newN, ...notes]);
      setSelectedNote(newN);
    } else {
      const updated = await api.updateNote(selectedNote.id, { title: noteTitle, content: noteContent });
      setNotes(notes.map(n => n.id === updated.id ? updated : n));
    }
  };

  const handleCreateNewNote = async () => {
    const n = await api.createNote('New Note', '');
    setNotes([n, ...notes]);
    setSelectedNote(n);
    setNoteTitle(n.title);
    setNoteContent(n.content);
  };

  const handleGenerateWriterPrompt = async () => {
    if (!writerTopic) return;
    const res = await api.testApi('/api/v1/workspace/writer-template', 'POST', {}, {
      template_type: writerTemplate,
      topic: writerTopic,
      tone: writerTone
    });
    if (res.body?.prompt) {
      setWriterPrompt(res.body.prompt);
    } else {
      setWriterPrompt(`Write a ${writerTone} ${writerTemplate} about: ${writerTopic}`);
    }
  };

  const handleRunCode = async () => {
    setRunningCode(true);
    try {
      const res = await api.runCode(code, 'python');
      setCodeOutput(res);
    } catch (e: any) {
      setCodeOutput({ success: false, stdout: '', stderr: e.message });
    } finally {
      setRunningCode(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const t = await api.createTask({ title: newTaskTitle.trim(), status: 'todo' });
    setTasks([t, ...tasks]);
    setNewTaskTitle('');
  };

  const handleUpdateTaskStatus = async (id: string, nextStatus: 'todo' | 'in_progress' | 'completed') => {
    const updated = await api.updateTask(id, { status: nextStatus });
    setTasks(tasks.map(t => t.id === id ? updated : t));
  };

  return (
    <div className="flex-1 h-[calc(100vh-3.5rem)] flex flex-col bg-[#0b0f19]">
      {/* Top Sub-Nav Bar */}
      <div className="px-6 py-3 border-b border-slate-800/40 glass-panel flex items-center justify-between">
        <div className="flex items-center space-x-2 text-sm font-semibold text-white">
          <Briefcase className="w-5 h-5 text-indigo-400" />
          <span>AI Productivity Workspace</span>
        </div>

        <div className="flex items-center space-x-2">
          {[
            { id: 'notes', label: 'AI Notes', icon: FileText },
            { id: 'writer', label: 'AI Writer', icon: PenTool },
            { id: 'playground', label: 'Code Sandbox', icon: Terminal },
            { id: 'tasks', label: 'Task Kanban', icon: CheckSquare }
          ].map(tab => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id as any)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  active 
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* TAB 1: AI NOTES */}
        {subTab === 'notes' && (
          <div className="h-full grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-4 rounded-2xl space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-300">My Notes ({notes.length})</span>
                <button 
                  onClick={handleCreateNewNote}
                  className="p-1 rounded-lg bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600 hover:text-white"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 max-h-[calc(100vh-14rem)] overflow-y-auto">
                {notes.map(n => (
                  <div
                    key={n.id}
                    onClick={() => {
                      setSelectedNote(n);
                      setNoteTitle(n.title);
                      setNoteContent(n.content);
                    }}
                    className={`p-3 rounded-xl cursor-pointer text-xs space-y-1 transition-all ${
                      selectedNote?.id === n.id 
                        ? 'bg-indigo-600/20 border border-indigo-500/40 text-white' 
                        : 'bg-slate-900/40 border border-slate-800 text-slate-400 hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="font-semibold text-slate-200 truncate">{n.title}</div>
                    <div className="text-[11px] text-slate-500 truncate">{n.content || 'Empty note...'}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Note Title..."
                  value={noteTitle}
                  onChange={e => setNoteTitle(e.target.value)}
                  className="w-full bg-transparent text-lg font-bold text-white outline-none border-b border-slate-800 pb-2"
                />

                <textarea
                  rows={14}
                  placeholder="Type your markdown notes here..."
                  value={noteContent}
                  onChange={e => setNoteContent(e.target.value)}
                  className="w-full glass-input text-xs rounded-xl p-4 text-slate-200 outline-none font-mono"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={handleSaveNote}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AI WRITER */}
        {subTab === 'writer' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-sm font-semibold text-white flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>AI Draft Generator</span>
              </h3>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Format</label>
                  <select
                    value={writerTemplate}
                    onChange={e => setWriterTemplate(e.target.value)}
                    className="w-full glass-input text-xs rounded-xl p-2.5 bg-slate-900 text-white outline-none"
                  >
                    <option value="email">Email</option>
                    <option value="blog">Blog Post</option>
                    <option value="essay">Essay</option>
                    <option value="cover_letter">Cover Letter</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Tone</label>
                  <select
                    value={writerTone}
                    onChange={e => setWriterTone(e.target.value)}
                    className="w-full glass-input text-xs rounded-xl p-2.5 bg-slate-900 text-white outline-none"
                  >
                    <option value="professional">Professional</option>
                    <option value="casual">Casual & Friendly</option>
                    <option value="persuasive">Persuasive</option>
                    <option value="academic">Academic</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Topic</label>
                  <input
                    type="text"
                    placeholder="e.g. Requesting budget allocation for local AI server"
                    value={writerTopic}
                    onChange={e => setWriterTopic(e.target.value)}
                    className="w-full glass-input text-xs rounded-xl p-2.5 text-white outline-none"
                  />
                </div>
              </div>

              <button
                onClick={handleGenerateWriterPrompt}
                className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold rounded-xl shadow-md"
              >
                Generate Prompt Template
              </button>
            </div>

            {writerPrompt && (
              <div className="glass-panel p-6 rounded-2xl space-y-3">
                <h4 className="text-xs font-semibold text-indigo-300">Generated Prompt:</h4>
                <div className="p-3 rounded-xl bg-slate-900/80 font-mono text-xs text-slate-200 border border-slate-800">
                  {writerPrompt}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CODE PLAYGROUND */}
        {subTab === 'playground' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300 flex items-center space-x-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span>Python Captive Runner</span>
                </span>
                <button
                  onClick={handleRunCode}
                  disabled={runningCode}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{runningCode ? 'Executing...' : 'Run Code'}</span>
                </button>
              </div>

              <textarea
                rows={16}
                value={code}
                onChange={e => setCode(e.target.value)}
                className="w-full glass-input text-xs rounded-xl p-4 text-emerald-300 outline-none font-mono bg-slate-950/80"
              />
            </div>

            <div className="glass-panel p-6 rounded-2xl space-y-3 flex flex-col">
              <span className="text-xs font-semibold text-slate-300">Execution Output</span>
              <div className="flex-1 p-4 rounded-xl bg-slate-950 font-mono text-xs border border-slate-800 overflow-y-auto space-y-2">
                {codeOutput ? (
                  <>
                    <div className="text-emerald-400 font-semibold">STDOUT:</div>
                    <pre className="text-slate-300 whitespace-pre-wrap">{codeOutput.stdout}</pre>
                    {codeOutput.stderr && (
                      <>
                        <div className="text-rose-400 font-semibold mt-2">STDERR:</div>
                        <pre className="text-rose-300 whitespace-pre-wrap">{codeOutput.stderr}</pre>
                      </>
                    )}
                  </>
                ) : (
                  <span className="text-slate-600">Click 'Run Code' to execute Python snippet safely locally.</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: TASK KANBAN */}
        {subTab === 'tasks' && (
          <div className="space-y-6">
            <form onSubmit={handleAddTask} className="flex space-x-2 max-w-xl">
              <input
                type="text"
                placeholder="Add new task..."
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
                className="flex-1 glass-input text-xs rounded-xl px-4 py-2.5 text-white outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
              >
                Add Task
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { status: 'todo', title: 'To Do', color: 'border-indigo-500/30' },
                { status: 'in_progress', title: 'In Progress', color: 'border-amber-500/30' },
                { status: 'completed', title: 'Completed', color: 'border-emerald-500/30' }
              ].map(col => (
                <div key={col.status} className={`glass-panel p-4 rounded-2xl border ${col.color} space-y-3`}>
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">{col.title}</h4>
                  
                  <div className="space-y-2">
                    {tasks.filter(t => t.status === col.status).map(t => (
                      <div key={t.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-2">
                        <div className="font-semibold text-slate-200">{t.title}</div>
                        <div className="flex justify-end space-x-1 pt-1">
                          {col.status !== 'todo' && (
                            <button
                              onClick={() => handleUpdateTaskStatus(t.id, 'todo')}
                              className="text-[10px] text-indigo-400 hover:underline"
                            >
                              Move Todo
                            </button>
                          )}
                          {col.status !== 'in_progress' && (
                            <button
                              onClick={() => handleUpdateTaskStatus(t.id, 'in_progress')}
                              className="text-[10px] text-amber-400 hover:underline"
                            >
                              Move In Progress
                            </button>
                          )}
                          {col.status !== 'completed' && (
                            <button
                              onClick={() => handleUpdateTaskStatus(t.id, 'completed')}
                              className="text-[10px] text-emerald-400 hover:underline"
                            >
                              Move Done
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
