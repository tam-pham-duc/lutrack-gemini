import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Cpu, 
  Plus, 
  CheckCircle2, 
  ArrowRight, 
  RotateCcw,
  Zap,
  Check,
  DownloadCloud
} from 'lucide-react';
import { Project, Workspace } from '../lib/types';
import { cn } from '../lib/utils';

interface WorkspaceAdvisorProps {
  activeWorkspaceId: string;
  onImportWorkflowTemplate: (template: {
    workspaceName: string;
    recommendedProjects: Array<{ name: string; description: string; clientSegment: string }>;
    taskPhases: string[];
  }) => void;
}

export const WorkspaceAdvisor: React.FC<WorkspaceAdvisorProps> = ({
  activeWorkspaceId,
  onImportWorkflowTemplate
}) => {
  const [sector, setSector] = useState('Construction & Outfitting');
  const [isTemplateLoading, setIsTemplateLoading] = useState(false);
  const [suggestedTemplate, setSuggestedTemplate] = useState<any | null>(null);

  // Conversational advisor chat
  const [userInput, setUserInput] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: 'Good morning. I am your LuTrack Enterprise Operations Advisor. Select an industrial sector below to generate structured project templates, or ask me operational strategy questions.' }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  const queryWorkflowTemplate = async () => {
    setIsTemplateLoading(true);
    setSuggestedTemplate(null);
    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'suggest-workflow-template',
          payload: { businessSector: sector }
        })
      });

      const data = await res.json();
      if (data.workspaceName) {
        setSuggestedTemplate(data);
      }
    } catch (e) {
      console.error("Workflow template generation failure", e);
    } finally {
      setIsTemplateLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    const query = userInput;
    setChatHistory(prev => [...prev, { sender: 'user', text: query }]);
    setUserInput('');
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ask-advisor',
          payload: {
            prompt: query,
            context: {
              activeWorkspaceId,
              historicalSector: sector
            }
          }
        })
      });

      const data = await res.json();
      if (data.text) {
        setChatHistory(prev => [...prev, { sender: 'ai', text: data.text }]);
      }
    } catch (e) {
      console.error("AI Advisor query error", e);
      setChatHistory(prev => [...prev, { sender: 'ai', text: 'I encountered an operational link failure calling the server client.' }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div id="ai-advisor-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Sector Template Generator Panel (Span 5) */}
      <div className="lg:col-span-5 bg-white border border-slate-150 rounded-xl p-5 shadow-xs flex flex-col justify-between min-h-[520px]">
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-50 pb-2">
            <Sparkles className="h-4 w-4 text-emerald-600 animate-pulse" />
            <h2 className="font-bold text-slate-800 text-sm">Industrial Template Composer</h2>
          </div>

          <p className="text-xs text-slate-500">
            Generate custom structural templates, recommended clients, and task stages for an sector of your choice.
          </p>

          <div className="space-y-3 pt-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Select Sector Segment</label>
            <div className="grid grid-cols-2 gap-2">
              {['Construction & Outfitting', 'Healthcare Operations', 'Software Engineering', 'Corporate Procurement'].map(opt => (
                <button
                  key={opt}
                  onClick={() => setSector(opt)}
                  className={cn(
                    "p-2.5 rounded-lg border text-left text-xs font-semibold transition",
                    sector === opt
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
            
            <button
              id="compose-template-btn"
              onClick={queryWorkflowTemplate}
              disabled={isTemplateLoading}
              className="mt-2 w-full bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-350 text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-sm"
            >
              <Cpu className="h-3.5 w-3.5" />
              {isTemplateLoading ? 'Assembling Templates...' : `Generate ${sector} Template`}
            </button>
          </div>

          {/* Render returned template if present */}
          {suggestedTemplate && (
            <div className="bg-emerald-50/40 p-3.5 border border-emerald-100/60 rounded-xl space-y-3 max-h-[240px] overflow-y-auto mt-2">
              <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold uppercase rounded px-1.5 py-0.2">Suggested Framework Config</span>
              <div>
                <h4 className="text-xs font-bold text-slate-800">{suggestedTemplate.workspaceName}</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">Recommended starting workspaces & project milestones.</p>
              </div>

              {/* Scope lists */}
              <div className="space-y-1 text-[10px] bg-white p-2.5 rounded border border-emerald-105">
                <span className="font-bold text-slate-700 block">Starting Projects:</span>
                {suggestedTemplate.recommendedProjects.map((p: any, idx: number) => (
                  <p key={idx} className="text-slate-500 leading-normal pl-2 border-l-2 border-emerald-200">
                    <span className="font-semibold text-slate-700">{p.name}</span>: {p.description}
                  </p>
                ))}
              </div>

              <div className="space-y-1 text-[10px]">
                <span className="font-bold text-slate-705 block">Task Workflow Stages:</span>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedTemplate.taskPhases.map((stage: string, idx: number) => (
                    <span key={idx} className="bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded uppercase font-mono tracking-tight text-[9px]">
                      {stage}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {suggestedTemplate && (
          <button
            onClick={() => {
              onImportWorkflowTemplate(suggestedTemplate);
              setSuggestedTemplate(null);
            }}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1.5 shadow-xs transition"
          >
            <DownloadCloud className="h-4 w-4" /> Import Suggested Framework Setup
          </button>
        )}
      </div>

      {/* Corporate Advisor Conversational Chat Panel (Span 7) */}
      <div className="lg:col-span-12 xl:col-span-7 bg-white border border-slate-150 rounded-xl p-5 shadow-xs flex flex-col justify-between h-[520px]">
        
        {/* Chat Head */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-indigo-600" />
            <h2 className="font-bold text-slate-800 text-sm">Corporate Co-pilot Chat</h2>
          </div>
          <button
            onClick={() => setChatHistory([{ sender: 'ai', text: 'Good morning. Ask me operational strategy questions.' }])}
            className="p-1 hover:bg-slate-50 border border-slate-200 text-slate-400 hover:text-slate-600 rounded"
            title="Reset history"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>

        {/* Message listings */}
        <div className="flex-1 overflow-y-auto my-3 space-y-4 pr-1">
          {chatHistory.map((chat, idx) => (
            <div 
              key={idx} 
              className={cn("flex gap-3 text-xs leading-relaxed", chat.sender === 'user' ? 'justify-end' : 'justify-start')}
            >
              {chat.sender === 'ai' && (
                <div className="h-7 w-7 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div className={cn(
                "p-3 rounded-xl max-w-[80%]",
                chat.sender === 'user'
                  ? 'bg-indigo-600 text-white font-medium'
                  : 'bg-slate-50 text-slate-700 border border-slate-100'
              )}>
                {chat.text}
              </div>

              {chat.sender === 'user' && (
                <div className="h-7 w-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200 font-bold">
                  DK
                </div>
              )}
            </div>
          ))}

          {isChatLoading && (
            <div className="flex gap-3 text-xs justify-start items-center">
              <div className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Sparkles className="h-4 w-4 animate-spin" />
              </div>
              <p className="text-slate-400 italic font-medium">BOS AI is evaluating execution logs...</p>
            </div>
          )}
        </div>

        {/* Form inputs */}
        <form onSubmit={handleSendMessage} className="flex gap-2 pt-2 border-t border-slate-100">
          <input
            id="chat-field-input"
            type="text"
            placeholder="e.g. How should I allocate budgets across multiple project queues?"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-200 text-xs py-2 px-3 focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded-lg"
          />
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg p-2 shrink-0 flex items-center justify-center shadow-xs transition"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

      </div>

    </div>
  );
};
