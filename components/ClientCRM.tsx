import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Mail, 
  Phone, 
  Building2, 
  CheckCircle, 
  TrendingUp, 
  Briefcase, 
  DollarSign, 
  Trash2, 
  ExternalLink,
  ChevronRight,
  UserCheck,
  X
} from 'lucide-react';
import { Client, Project, Task, WorkspaceMember } from '../lib/types';
import { cn } from '../lib/utils';

interface ClientCRMProps {
  clients: Client[];
  projects: Project[];
  tasks: Task[];
  members: WorkspaceMember[];
  onAddClient: (name: string, company: string, email: string, phone: string, status: 'active' | 'lead' | 'inactive') => void;
  onAddProject: (name: string, description: string, clientId: string | null, status: Project['status'], budget: number, startDate: string, endDate: string) => void;
  onDeleteClient: (id: string) => void;
  onDeleteProject: (id: string) => void;
}

export const ClientCRM: React.FC<ClientCRMProps> = ({
  clients,
  projects,
  tasks,
  members,
  onAddClient,
  onAddProject,
  onDeleteClient,
  onDeleteProject
}) => {
  const [isClientOpen, setIsClientOpen] = useState(false);
  const [isProjectOpen, setIsProjectOpen] = useState(false);

  // New Client inputs
  const [cName, setCName] = useState('');
  const [cCompany, setCCompany] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cStatus, setCStatus] = useState<'active' | 'lead' | 'inactive'>('active');

  // New Project inputs
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pClientId, setPClientId] = useState('');
  const [pStatus, setPStatus] = useState<Project['status']>('planning');
  const [pBudget, setPBudget] = useState(0);
  const [pStart, setPStart] = useState('');
  const [pEnd, setPEnd] = useState('');

  const handleClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cCompany.trim()) return;
    onAddClient(cName, cCompany, cEmail, cPhone, cStatus);
    setCName('');
    setCCompany('');
    setCEmail('');
    setCPhone('');
    setIsClientOpen(false);
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    onAddProject(
      pName,
      pDesc,
      pClientId || null,
      pStatus,
      pBudget,
      pStart,
      pEnd
    );
    setPName('');
    setPDesc('');
    setPClientId('');
    setPStatus('planning');
    setPBudget(0);
    setPStart('');
    setPEnd('');
    setIsProjectOpen(false);
  };

  return (
    <div id="crm-root" className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 pb-5 gap-4">
        <div>
          <h2 className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-1 font-mono">ACCOUNT SYSTEM</h2>
          <h1 className="text-xl font-bold text-[#1A1A1A] tracking-tight flex items-center gap-2">
            Multi-Tenant Client CRM & Projects
          </h1>
          <p className="text-xs text-gray-500">
            Monitor client accounts, align capital outlays, and tie contracts to active task boards.
          </p>
        </div>
        <div className="flex items-center gap-2 md:self-center">
          <button
            onClick={() => setIsClientOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold hover:bg-gray-50 border border-gray-200 rounded-lg text-gray-700 transition shadow-3xs"
          >
            <Plus className="h-3.5 w-3.5" /> Onboard Client
          </button>
          <button
            onClick={() => setIsProjectOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-3xs transition"
          >
            <Plus className="h-3.5 w-3.5" /> Assemble Project
          </button>
        </div>
      </div>

      {/* Primary Grid Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Clients Directory Column (Span 1) */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-[#1A1A1A] text-sm flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-indigo-600" />
              CRM Partners
            </h3>
            <span className="text-[9px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider">
              {clients.length} ACCOUNTS
            </span>
          </div>

          <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
            {clients.map(cl => {
              const clientProjects = projects.filter(p => p.client_id === cl.id);
              const totalActiveBudget = clientProjects.reduce((sum, p) => sum + (p.budget || 0), 0);

              return (
                <div key={cl.id} className="p-4 bg-[#FAFAFA] border border-gray-150 rounded-xl hover:border-gray-300 transition-all space-y-2.5 relative group shadow-3xs">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-[#1A1A1A] tracking-tight">{cl.companyName}</h4>
                      <p className="text-[10px] text-gray-400 mt-1 font-mono uppercase tracking-wider">Rep: {cl.name}</p>
                    </div>
                    <span className={cn(
                      "text-[8px] font-extrabold px-1.5 py-0.5 select-none border rounded font-mono uppercase tracking-widest",
                      cl.status === 'active' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-gray-100 border-gray-200 text-gray-500'
                    )}>
                      {cl.status}
                    </span>
                  </div>

                  {/* Client statistics */}
                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 border-t border-gray-100 pt-2.5">
                    <span className="flex items-center gap-1 font-semibold">
                      <Briefcase className="h-3.5 w-3.5 text-gray-400" /> {clientProjects.length} Projects
                    </span>
                    <span className="font-extrabold text-indigo-750" suppressHydrationWarning>
                      ${totalActiveBudget.toLocaleString('en-US')} Total
                    </span>
                  </div>

                  {/* Compact communication fields */}
                  <div className="text-[10px] text-gray-400 space-y-1 font-mono pt-1">
                    <p className="flex items-center gap-1.5 truncate"><Mail className="h-3.5 w-3.5 text-teal-500 shrink-0" /> {cl.email}</p>
                    <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-indigo-505 shrink-0" /> {cl.phone}</p>
                  </div>

                  {/* Absolute positioning of Delete option on hover only */}
                  <button
                    onClick={() => onDeleteClient(cl.id)}
                    className="absolute top-2.5 right-2 bg-white hover:bg-rose-50 border border-rose-100 text-rose-600 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Unboard account"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Project Pipeline Column (Span 2) */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-[#1A1A1A] text-sm flex items-center gap-2">
              <Building2 className="h-4.5 w-4.5 text-emerald-600" />
              Active Relational Projects
            </h3>
            <span className="text-[9px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider border border-gray-200">
              {projects.length} PIPELINES
            </span>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {projects.map(p => {
              const cl = clients.find(c => c.id === p.client_id);
              const pt = tasks.filter(t => t.project_id === p.id);
              const doneCount = pt.filter(t => t.status_id === 'st-completed' || t.status_id === 'st-sy-completed').length;
              const barPercentage = pt.length > 0 ? Math.round((doneCount / pt.length) * 100) : 0;

              return (
                <div key={p.id} className="p-4 bg-white border border-slate-200 hover:border-slate-300 rounded-xl shadow-3xs hover:shadow-2xs transition-all space-y-3 relative group">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-1">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{p.name}</h4>
                      <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{p.description}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "text-[9px] font-extrabold px-1.5 py-0.2 select-none border rounded uppercase tracking-wider",
                        p.status === 'active' && 'bg-emerald-50 text-emerald-800 border-emerald-100',
                        p.status === 'planning' && 'bg-blue-50 text-blue-850 border-blue-105',
                        p.status === 'in_review' && 'bg-amber-50 text-amber-805 border-amber-105',
                        p.status === 'on_hold' && 'bg-rose-50 text-rose-800 border-rose-105',
                      )}>
                        {p.status}
                      </span>
                    </div>
                  </div>

                  {/* Project specific details info */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[10px] font-mono text-slate-500 border-t border-b border-slate-100 py-2">
                    <div>
                      <span className="text-slate-400 block font-sans">CLIENT</span>
                      <span className="font-bold text-slate-700 truncate block">
                        {cl ? cl.companyName : 'Internal Team Scope'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-sans">BUDGET ALLOY</span>
                      <span className="font-bold text-slate-705 block" suppressHydrationWarning>
                        ${p.budget ? p.budget.toLocaleString('en-US') : '0.00'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-sans">START DATE</span>
                      <span className="font-bold block text-slate-500">
                        {p.start_date || 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-sans">TARGET DEADLINE</span>
                      <span className="font-bold block text-slate-500">
                        {p.end_date || 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* Progress tracker bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Completed Workflow Steps</span>
                      <span className="font-bold text-indigo-700">{barPercentage}% ({doneCount}/{pt.length})</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full rounded-full transition-all" style={{ width: `${barPercentage}%` }} />
                    </div>
                  </div>

                  {/* Delete option */}
                  <button
                    onClick={() => onDeleteProject(p.id)}
                    className="absolute top-2.5 right-2 bg-white hover:bg-rose-50 border border-rose-100 text-rose-600 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete project"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* ONBOARD CLIENT DIALOG */}
      {isClientOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-slate-150 shadow-lg max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm">Onboard Client / Partner</h3>
              <button onClick={() => setIsClientOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleClientSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Company / Organization *</label>
                <input
                  id="client-comp-name"
                  type="text"
                  placeholder="e.g. Acme Commercial Real Estate"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={cCompany}
                  onChange={(e) => setCCompany(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Representative Name *</label>
                <input
                  id="client-rep-name"
                  type="text"
                  placeholder="e.g. John Doe, COO"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Email Account</label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg"
                  value={cEmail}
                  onChange={(e) => setCEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Communications Phone</label>
                <input
                  type="text"
                  placeholder="+1 (415) 555-0100"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg"
                  value={cPhone}
                  onChange={(e) => setCPhone(e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Status Perspective</label>
                <select
                  value={cStatus}
                  onChange={(e) => setCStatus(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2 px-2 rounded-lg"
                >
                  <option value="active">Active Client</option>
                  <option value="lead">Pipeline Lead</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-150 pt-3">
                <button
                  type="button"
                  onClick={() => setIsClientOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg"
                >
                  Onboard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ASSEMBLE PROJECT DIALOG */}
      {isProjectOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-slate-150 shadow-lg max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm">Assemble CRM Project</h3>
              <button onClick={() => setIsProjectOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleProjectSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Project Name *</label>
                <input
                  id="project-field-name"
                  type="text"
                  placeholder="e.g. HQ Solar Microgrid Retrofitting"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Description</label>
                <textarea
                  id="project-field-desc"
                  placeholder="Briefly summarize milestones, material allocations, and expectations..."
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Link Client Account</label>
                <select
                  value={pClientId}
                  onChange={(e) => setPClientId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-2 px-2 rounded-lg"
                >
                  <option value="">Internal Scope (No client)</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.companyName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Financial Budget Limit ($)</label>
                  <input
                    type="number"
                    value={pBudget}
                    onChange={(e) => setPBudget(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-1.5 px-3 rounded-lg"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Operational status</label>
                  <select
                    value={pStatus}
                    onChange={(e) => setPStatus(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-2 px-2 rounded-lg"
                  >
                    <option value="planning">Planning Phase</option>
                    <option value="active">Active Execution</option>
                    <option value="in_review">Evaluation & Review</option>
                    <option value="on_hold">On Hold</option>
                    <option value="completed">Completed Closeout</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Start Date</label>
                  <input
                    type="date"
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-1.5 px-3 rounded-lg bg-white"
                    value={pStart}
                    onChange={(e) => setPStart(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Target End Date</label>
                  <input
                    type="date"
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-1.5 px-3 rounded-lg bg-white"
                    value={pEnd}
                    onChange={(e) => setPEnd(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-150 pt-3">
                <button
                  type="button"
                  onClick={() => setIsProjectOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg"
                >
                  Assemble
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
