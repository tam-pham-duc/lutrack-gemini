import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  Edit, 
  Sparkles, 
  Cpu, 
  Check, 
  FileText, 
  ChevronRight,
  BookMarked,
  Layers,
  X 
} from 'lucide-react';
import { KnowledgeDoc } from '../lib/types';
import { cn } from '../lib/utils';

interface KnowledgeHubProps {
  docs: KnowledgeDoc[];
  onAddDoc: (title: string, category: string, content: string) => void;
  onUpdateDoc: (doc: KnowledgeDoc) => void;
  onDeleteDoc: (id: string) => void;
}

export const KnowledgeHub: React.FC<KnowledgeHubProps> = ({
  docs,
  onAddDoc,
  onUpdateDoc,
  onDeleteDoc
}) => {
  const [activeDoc, setActiveDoc] = useState<KnowledgeDoc | null>(docs[0] || null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // New Doc fields
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Standard Operations');
  const [newContent, setNewContent] = useState('');

  // Editing active doc fields
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editContent, setEditContent] = useState('');

  // AI Summary stats
  const [aiSummary, setAiSummary] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddDoc(newTitle, newCategory, newContent);
    
    // Auto focus newly created document
    const newlyCreatedId = Math.random().toString(36).substring(2, 11);
    const mockCreatedDoc: KnowledgeDoc = {
      id: newlyCreatedId,
      workspace_id: 'ws-apex',
      title: newTitle,
      category: newCategory,
      content: newContent,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by_name: 'Dang Kiem'
    };
    setActiveDoc(mockCreatedDoc);
    
    setNewTitle('');
    setNewContent('');
    setIsCreateOpen(false);
  };

  const handleSaveEdit = () => {
    if (!activeDoc) return;
    const updated = {
      ...activeDoc,
      title: editTitle,
      category: editCategory,
      content: editContent,
      updated_at: new Date().toISOString()
    };
    onUpdateDoc(updated);
    setActiveDoc(updated);
    setIsEditing(false);
  };

  const startEditing = () => {
    if (!activeDoc) return;
    setEditTitle(activeDoc.title);
    setEditCategory(activeDoc.category);
    setEditContent(activeDoc.content);
    setIsEditing(true);
  };

  const queryAiDigest = async () => {
    if (!activeDoc) return;
    setIsAiLoading(true);
    setAiSummary('');
    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ask-advisor',
          payload: {
            prompt: `Summarize this corporate operating procedure doc in 3 bullet points focusing on strict compliance boundaries and concrete checklist steps. Keep it highly tactical. Do not include markdown headers or greetings:\n\n${activeDoc.content}`
          }
        })
      });

      const data = await res.json();
      if (data.text) {
        setAiSummary(data.text);
      }
    } catch (e) {
      console.error("AI operations error:", e);
      setAiSummary("Could not produce summary. Verify server status.");
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div id="wiki-catalog-root" className="space-y-6">
      
      {/* Header section with add options */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-5 gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            Workspace Knowledge Retainment Hub
          </h1>
          <p className="text-sm text-slate-500">
            Retain checklists, compliance SOPs, legal playbooks, and structural process specs.
          </p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition self-start"
        >
          <Plus className="h-3.5 w-3.5" /> Drafting SOP
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Directory Sidebar (Span 4) */}
        <div className="lg:col-span-4 bg-white border border-slate-150 rounded-xl p-4 shadow-3xs space-y-4">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block border-b border-slate-50 pb-2">
            Knowledgebase Index
          </span>

          <div className="space-y-1.5 max-h-[480px] overflow-y-auto pr-1">
            {docs.map(doc => (
              <button
                key={doc.id}
                onClick={() => {
                  setActiveDoc(doc);
                  setIsEditing(false);
                  setAiSummary('');
                }}
                className={cn(
                  "w-full text-left p-3 rounded-lg flex items-center justify-between border transition",
                  activeDoc?.id === doc.id
                    ? "bg-indigo-50/75 border-indigo-200 text-indigo-900 font-medium"
                    : "bg-white border-transparent hover:bg-slate-50 text-slate-700"
                )}
              >
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-bold truncate">{doc.title}</p>
                  <span className="text-[9px] mt-0.5 text-slate-400 bg-slate-100 px-1 py-0.2 rounded font-mono block w-fit">
                    {doc.category}
                  </span>
                </div>
                <ChevronRight className={cn("h-3.5 w-3.5 shrink-0 transition-transform", activeDoc?.id === doc.id ? "text-indigo-600 translate-x-0.5" : "text-slate-300")} />
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Document Reader Screen (Span 8) */}
        <div className="lg:col-span-8 bg-white border border-slate-150 rounded-xl shadow-xs min-h-[500px]">
          {activeDoc ? (
            <div className="p-6 space-y-5">
              
              {/* Reader Head details */}
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 gap-3">
                <div className="min-w-0">
                  <span className="text-xs font-mono font-bold text-slate-400 tracking-wider">
                    SOP SYSTEM INDEX: {activeDoc.category}
                  </span>
                  <h2 className="text-lg font-bold text-slate-800 line-clamp-2 mt-1">{activeDoc.title}</h2>
                  <p className="text-[10px] text-slate-400 mt-1" suppressHydrationWarning>
                    Compiled by {activeDoc.created_by_name} • Updated {new Date(activeDoc.updated_at).toLocaleDateString('en-US')}
                  </p>
                </div>

                <div className="flex items-center gap-2shrink-0">
                  <button
                    onClick={startEditing}
                    className="p-1.5 hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-lg hover:text-slate-800 transition"
                    title="Edit content"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      onDeleteDoc(activeDoc.id);
                      setActiveDoc(docs.find(d => d.id !== activeDoc.id) || null);
                    }}
                    className="p-1.5 hover:bg-rose-50 border border-rose-100 text-rose-500 rounded-lg hover:text-rose-700 transition"
                    title="Delete SOP"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Reader Body or Editor */}
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Title</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Category</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Content (Markdown supported)</label>
                    <textarea
                      rows={10}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg font-mono leading-relaxed"
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                    />
                  </div>

                  <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Dismiss Editing
                    </button>
                    <button
                      onClick={handleSaveEdit}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  
                  {/* AI Quick helper Panel */}
                  <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100/40 relative overflow-hidden">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                        <Cpu className="h-3.5 w-3.5 text-emerald-600" />
                        AI SOP Comprehension Digest
                      </span>

                      <button
                        onClick={queryAiDigest}
                        disabled={isAiLoading}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-[9px] px-2.5 py-1 rounded inline-flex items-center gap-1 transition"
                      >
                        <Sparkles className="h-3 w-3" />
                        {isAiLoading ? 'Analyzing text...' : 'Summarize Protocols'}
                      </button>
                    </div>

                    {aiSummary && (
                      <div className="bg-white p-3 rounded-lg border border-emerald-100 text-xs text-slate-700 leading-relaxed font-sans max-h-[160px] overflow-y-auto mt-2">
                        {aiSummary}
                      </div>
                    )}
                  </div>

                  {/* Render Core Doc Contents */}
                  <div className="prose prose-sm max-w-none text-slate-700 font-sans leading-relaxed whitespace-pre-wrap select-text">
                    {activeDoc.content}
                  </div>

                </div>
              )}

            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 text-xs py-24">
              📘 Select as SOP from the Index, or draft a new workspace guideline.
            </div>
          )}
        </div>

      </div>

      {/* DRAFTING SOP DIALOG */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-slate-150 shadow-lg max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm">Draft Corporate SOP</h3>
              <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Standard Title *</label>
                <input
                  id="sop-title"
                  type="text"
                  placeholder="e.g. Critical Safety Scaffolding Requirements"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Category Category</label>
                <input
                  id="sop-category"
                  type="text"
                  placeholder="e.g. Health & Safety / Legal Protocols"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Operational process guidelines</label>
                <textarea
                  id="sop-content"
                  placeholder="Enter details, procedures, items lists..."
                  rows={6}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg font-mono leading-relaxed"
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-150 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg"
                >
                  File & Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
