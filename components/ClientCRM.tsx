import React, { useState, useEffect } from 'react';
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
  X,
  ShieldAlert,
  Clock,
  ArrowUpRight,
  Activity,
  FileText,
  AlertTriangle,
  Calendar,
  Lock,
  Unlock,
  Settings,
  User,
  Layers,
  MessageSquare,
  CheckSquare,
  Sparkles,
  Check,
  Filter,
  RefreshCw,
  Search,
  BookOpen
} from 'lucide-react';
import { Client, Project, Task, WorkspaceMember } from '../lib/types';
import { cn } from '../lib/utils';
import { UnifiedTaskStore } from '../lib/taskStore';

interface ClientCRMProps {
  clients: Client[];
  projects: Project[];
  tasks: Task[];
  members: WorkspaceMember[];
  currentMember?: WorkspaceMember | null;
  onAddClient: (name: string, company: string, email: string, phone: string, status: 'active' | 'lead' | 'inactive') => void;
  onAddProject: (name: string, description: string, clientId: string | null, status: Project['status'], budget: number, startDate: string, endDate: string) => void;
  onDeleteClient: (id: string) => void;
  onDeleteProject: (id: string) => void;
}

interface ClientExtension {
  managerId: string;
  stage: 'lead' | 'contacted' | 'onboarding' | 'active' | 'stale' | 'inactive';
  health: 'healthy' | 'warning' | 'risk';
  contractValue: number;
  lastContactedAt: string;
  engagementScore: number;
  escalationRisk: boolean;
  notes: Array<{ id: string; type: string; content: string; created_by_name: string; created_at: string }>;
  documents: Array<{ id: string; title: string; category: string; content: string; created_at: string; signedBy?: string }>;
}

interface ProjectExtension {
  phase: 'Discovery' | 'Planning' | 'Execution' | 'Review' | 'Closeout';
  burnRate: number;
  staffing: string[];
}

export const ClientCRM: React.FC<ClientCRMProps> = ({
  clients,
  projects,
  tasks,
  members,
  currentMember,
  onAddClient,
  onAddProject,
  onDeleteClient,
  onDeleteProject
}) => {
  // Stable reference time for purity compliance
  const [referenceTime, setReferenceTime] = useState(1779312000000);
  useEffect(() => {
    // Defer to prevent synchronous cascading render rule alerts
    const timer = setTimeout(() => {
      setReferenceTime(Date.now());
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // SSR Guard and state loading
  const saveKey = 'lutrack_crm_intel_extensions';

  const [clientExt, setClientExt] = useState<Record<string, ClientExtension>>({});
  const [projExt, setProjExt] = useState<Record<string, ProjectExtension>>({});
  const [isClientOpen, setIsClientOpen] = useState(false);
  const [isProjectOpen, setIsProjectOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  
  // Tab within client detail drawer
  const [drawerTab, setDrawerTab] = useState<'overview' | 'projects' | 'timeline' | 'docs'>('overview');

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterManager, setFilterManager] = useState('');
  const [filterHealth, setFilterHealth] = useState('');
  const [filterStage, setFilterStage] = useState('');
  const [sortBy, setSortBy] = useState<'value' | 'alphabetical' | 'projects' | 'health'>('value');

  // New Client Fields
  const [cCompany, setCCompany] = useState('');
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cStatus, setCStatus] = useState<'active' | 'lead' | 'inactive'>('active');
  const [cManagerSelected, setCManagerSelected] = useState('');
  const [cContractValue, setCContractValue] = useState(50000);

  // New Project Fields
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pClientId, setPClientId] = useState('');
  const [pStatus, setPStatus] = useState<Project['status']>('planning');
  const [pBudget, setPBudget] = useState(0);
  const [pStart, setPStart] = useState('');
  const [pEnd, setPEnd] = useState('');
  const [pPhase, setPPhase] = useState<'Discovery' | 'Planning' | 'Execution' | 'Review' | 'Closeout'>('Planning');

  // Drawer Interactions
  const [newLogText, setNewLogText] = useState('');
  const [newLogType, setNewLogType] = useState('call');
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocCategory, setNewDocCategory] = useState('SLA');
  const [newDocContent, setNewDocContent] = useState('');

  // Initial Seed Generator
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem(saveKey);
    let lClient: Record<string, ClientExtension> = {};
    let lProj: Record<string, ProjectExtension> = {};

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        lClient = parsed.clients || {};
        lProj = parsed.projects || {};
      } catch (e) {
        console.error(e);
      }
    }

    // Ensure all clients in props have extensions
    clients.forEach((cl, idx) => {
      if (!lClient[cl.id]) {
        const managerId = members.length > 0 ? members[idx % members.length].id : 'mem-dang';
        const rawHealths: Array<'healthy' | 'warning' | 'risk'> = ['healthy', 'warning', 'healthy', 'risk'];
        const health = cl.status === 'inactive' ? 'warning' : rawHealths[idx % rawHealths.length];
        const rawStages: Array<'lead' | 'contacted' | 'onboarding' | 'active' | 'stale' | 'inactive'> = ['active', 'onboarding', 'lead', 'stale'];
        const stage = cl.status === 'lead' ? 'lead' : cl.status === 'inactive' ? 'inactive' : rawStages[idx % rawStages.length];
        const lastDays = [2, 5, 12, 22][idx % 4];
        const dateObj = new Date();
        dateObj.setDate(dateObj.getDate() - lastDays);

        lClient[cl.id] = {
          managerId,
          stage,
          health,
          contractValue: 40000 + (idx * 30000) % 180000,
          lastContactedAt: dateObj.toISOString().split('T')[0],
          engagementScore: 100 - (lastDays * 2.5),
          escalationRisk: health === 'risk',
          notes: [
            {
              id: `n-${cl.id}-1`,
              type: 'meeting',
              content: 'Intake briefing done. Standard SLA baseline metrics approved.',
              created_by_name: members[idx % members.length]?.name || 'System Manager',
              created_at: new Date(Date.now() - 432000000).toISOString()
            }
          ],
          documents: [
            {
              id: `d-${cl.id}-sla`,
              title: 'Master Service Level Agreement (SLA)',
              category: 'SLA',
              content: 'Standard corporate SLA. Guarantees 99.9% uptime on active workspace pipelines with 2h response metrics.',
              created_at: new Date(Date.now() - 864000000).toISOString(),
              signedBy: members[idx % members.length]?.name || 'System authorized'
            }
          ]
        };
      }
    });

    // Ensure all projects have extensions
    projects.forEach((p, idx) => {
      if (!lProj[p.id]) {
        const rawPhases: Array<'Discovery' | 'Planning' | 'Execution' | 'Review' | 'Closeout'> = ['Planning', 'Execution', 'Discovery', 'Review', 'Closeout'];
        const phase = p.status === 'planning' ? 'Planning' : p.status === 'active' ? 'Execution' : rawPhases[idx % rawPhases.length];
        const burnRates = [45, 82, 105, 120, 60];
        const burnRate = burnRates[idx % burnRates.length];
        const staffing = members.length > 0 ? [members[idx % members.length].id] : [];

        lProj[p.id] = {
          phase,
          burnRate,
          staffing
        };
      }
    });

    setTimeout(() => {
      setClientExt(lClient);
      setProjExt(lProj);
      localStorage.setItem(saveKey, JSON.stringify({ clients: lClient, projects: lProj }));
    }, 0);
  }, [clients, projects, members]);

  // Save changes helper
  const saveExtensions = (newClients: Record<string, ClientExtension>, newProjects: Record<string, ProjectExtension>) => {
    setClientExt(newClients);
    setProjExt(newProjects);
    localStorage.setItem(saveKey, JSON.stringify({ clients: newClients, projects: newProjects }));
  };

  // Callback wrapper for Client creation
  const handleClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCompany.trim() || !cName.trim()) return;
    onAddClient(cName, cCompany, cEmail, cPhone, cStatus);

    // Save temporary state so that on next reload, the input values persist
    const newId = `cl-temp-${Date.now()}`;
    const updatedCli = { ...clientExt };
    updatedCli[newId] = {
      managerId: cManagerSelected || (members[0]?.id || 'mem-dang'),
      stage: cStatus === 'lead' ? 'lead' : 'active',
      health: 'healthy',
      contractValue: Number(cContractValue) || 50000,
      lastContactedAt: new Date().toISOString().split('T')[0],
      engagementScore: 100,
      escalationRisk: false,
      notes: [{ id: 'n-new-init', type: 'system', content: 'Account established via BOS Onboarding pipeline wizard.', created_by_name: currentMember?.name || 'Administrator', created_at: new Date().toISOString() }],
      documents: []
    };
    saveExtensions(updatedCli, projExt);

    setCCompany('');
    setCName('');
    setCEmail('');
    setCPhone('');
    setCStatus('active');
    setCContractValue(50000);
    setIsClientOpen(false);
  };

  // Wrapper for project assembly
  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    onAddProject(pName, pDesc, pClientId || null, pStatus, pBudget, pStart, pEnd);

    const tempId = `pr-temp-${Date.now()}`;
    const updatedProj = { ...projExt };
    updatedProj[tempId] = {
      phase: pPhase,
      burnRate: 70,
      staffing: members[0] ? [members[0].id] : []
    };
    saveExtensions(clientExt, updatedProj);

    setPName('');
    setPDesc('');
    setPClientId('');
    setPStatus('planning');
    setPBudget(0);
    setPStart('');
    setPEnd('');
    setIsProjectOpen(false);
  };

  // Trigger standard audit-onboarding flow for Client
  const handleTriggerWorkflowSeed = (clId: string) => {
    const defaultProjName = `BOS Enterprise Implementation - Phase 1`;
    const defaultProjDesc = `Relational onboarding project template to establish security review logs, workspace configurations, and checklist guidelines.`;
    onAddProject(defaultProjName, defaultProjDesc, clId, 'active', 75000, new Date().toISOString().split('T')[0], new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().split('T')[0]);
    
    // Add communication entry
    const updatedCli = { ...clientExt };
    if (updatedCli[clId]) {
      updatedCli[clId].notes.unshift({
        id: `note-wf-${Date.now()}`,
        type: 'sla',
        content: `System auto-generated standard operational integration workflow template with target capital SLA.`,
        created_by_name: currentMember?.name || 'Workflow System',
        created_at: new Date().toISOString()
      });
      // Touch communication freshness
      updatedCli[clId].lastContactedAt = new Date().toISOString().split('T')[0];
      updatedCli[clId].engagementScore = 100;
      saveExtensions(updatedCli, projExt);
    }
  };

  // Details updates inside Drawer
  const updateClientManager = (clId: string, managerId: string) => {
    const updated = { ...clientExt };
    if (updated[clId]) {
      updated[clId] = { ...updated[clId], managerId };
      saveExtensions(updated, projExt);
    }
  };

  const updateClientHealth = (clId: string, health: 'healthy' | 'warning' | 'risk') => {
    const updated = { ...clientExt };
    if (updated[clId]) {
      updated[clId] = { ...updated[clId], health, escalationRisk: health === 'risk' };
      saveExtensions(updated, projExt);
    }
  };

  const updateClientStage = (clId: string, stage: 'lead' | 'contacted' | 'onboarding' | 'active' | 'stale' | 'inactive') => {
    const updated = { ...clientExt };
    if (updated[clId]) {
      updated[clId] = { ...updated[clId], stage };
      saveExtensions(updated, projExt);
    }
  };

  const updateClientVal = (clId: string, val: number) => {
    const updated = { ...clientExt };
    if (updated[clId]) {
      updated[clId] = { ...updated[clId], contractValue: val };
      saveExtensions(updated, projExt);
    }
  };

  // Add Comment/Touchpoint Log
  const handleAddLog = (clId: string) => {
    if (!newLogText.trim()) return;
    const updated = { ...clientExt };
    if (updated[clId]) {
      const logItem = {
        id: `note-added-${Date.now()}`,
        type: newLogType,
        content: newLogText,
        created_by_name: currentMember?.name || 'You',
        created_at: new Date().toISOString()
      };
      updated[clId].notes.unshift(logItem);
      updated[clId].lastContactedAt = new Date().toISOString().split('T')[0];
      updated[clId].engagementScore = Math.min(updated[clId].engagementScore + 10, 100);
      saveExtensions(updated, projExt);
      setNewLogText('');
    }
  };

  // Add Compliance SOP/Doc
  const handleAddDoc = (clId: string) => {
    if (!newDocTitle.trim() || !newDocContent.trim()) return;
    const updated = { ...clientExt };
    if (updated[clId]) {
      const docItem = {
        id: `doc-added-${Date.now()}`,
        title: newDocTitle,
        category: newDocCategory,
        content: newDocContent,
        created_at: new Date().toISOString(),
        signedBy: currentMember?.name || 'Administrator'
      };
      updated[clId].documents.unshift(docItem);
      saveExtensions(updated, projExt);
      setNewDocTitle('');
      setNewDocContent('');
    }
  };

  // Delete Doc
  const handleDeleteDoc = (clId: string, docId: string) => {
    const updated = { ...clientExt };
    if (updated[clId]) {
      updated[clId].documents = updated[clId].documents.filter(d => d.id !== docId);
      saveExtensions(updated, projExt);
    }
  };

  // Dynamic Relational Analytics Calculations
  const clientDetail = clients.find(c => c.id === selectedClientId);
  const activeClientExt = selectedClientId ? clientExt[selectedClientId] : null;

  // Blocker mapping: check how many unfinished tasks for key project have active blockers
  const getProjectBlockers = (pId: string) => {
    const projTasks = tasks.filter(t => t.project_id === pId);
    return projTasks.filter(t => {
      // Is task completed?
      const isDone = t.status_id === 'st-completed' || t.status_id === 'st-sy-completed' || t.status_id.includes('complete');
      if (isDone) return false;
      // Are there active blockers?
      const blockers = t.blocked_by_ids || [];
      const unfinishedBlockers = blockers.filter(bid => {
        const bTask = tasks.find(tk => tk.id === bid);
        return bTask && !(bTask.status_id === 'st-completed' || bTask.status_id === 'st-sy-completed' || bTask.status_id.includes('complete'));
      });
      return unfinishedBlockers.length > 0;
    }).length;
  };

  // Health and budget summary
  const totalValue = clients.reduce((sum, c) => sum + (clientExt[c.id]?.contractValue || 0), 0);
  const warningCount = clients.filter(c => clientExt[c.id]?.health === 'warning').length;
  const riskCount = clients.filter(c => clientExt[c.id]?.health === 'risk').length;
  const pipelineProjs = projects.length;
  
  // Stale accounts check (over 15 days no touchpoint)
  const staleAccounts = clients.filter(c => {
    const ext = clientExt[c.id];
    if (!ext) return false;
    const last = new Date(ext.lastContactedAt);
    const diff = (referenceTime - last.getTime()) / (1000 * 3600 * 24);
    return diff > 14;
  });

  // Capacity overload warning on Account Managers (> 2 active projects output)
  const managerLoads = members.reduce((acc, m) => {
    const clientsManaged = clients.filter(c => clientExt[c.id]?.managerId === m.id);
    const activeProjsCount = projects.filter(p => p.client_id && clientsManaged.some(cm => cm.id === p.client_id) && p.status === 'active').length;
    acc[m.id] = { name: m.name, projects: activeProjsCount };
    return acc;
  }, {} as Record<string, { name: string; projects: number }>);

  // Filter clients on the fly
  const filteredClients = clients.filter(c => {
    const ext = clientExt[c.id] || { managerId: '', health: '', stage: '' };
    const query = searchTerm.toLowerCase();
    const clNameMatch = c.name.toLowerCase().includes(query) || c.companyName.toLowerCase().includes(query) || c.phone.includes(query) || c.email.includes(query);
    const mgrMatch = !filterManager || ext.managerId === filterManager;
    const hlMatch = !filterHealth || ext.health === filterHealth;
    const stgMatch = !filterStage || ext.stage === filterStage;
    return clNameMatch && mgrMatch && hlMatch && stgMatch;
  }).sort((a, b) => {
    const extA = clientExt[a.id];
    const extB = clientExt[b.id];
    if (sortBy === 'value') {
      return (extB?.contractValue || 0) - (extA?.contractValue || 0);
    }
    if (sortBy === 'alphabetical') {
      return a.companyName.localeCompare(b.companyName);
    }
    if (sortBy === 'projects') {
      const countA = projects.filter(p => p.client_id === a.id).length;
      const countB = projects.filter(p => p.client_id === b.id).length;
      return countB - countA;
    }
    if (sortBy === 'health') {
      const map: Record<string, number> = { risk: 3, warning: 2, healthy: 1 };
      return (map[extB?.health || 'healthy'] || 0) - (map[extA?.health || 'healthy'] || 0);
    }
    return 0;
  });

  // Group projects visually based on stages if requested
  const visibleProjects = projects.filter(p => {
    // Show relational matching
    if (!searchTerm) return true;
    return p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.description.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // SLA status color mapping
  const getHealthBadgeClass = (h?: string) => {
    switch(h) {
      case 'healthy': return 'bg-emerald-50 text-emerald-700 border-emerald-200/60 font-semibold';
      case 'warning': return 'bg-amber-50 text-amber-700 border-amber-200/60 font-semibold';
      case 'risk': return 'bg-rose-50 text-rose-700 border-rose-250 animate-pulse font-extrabold';
      default: return 'bg-slate-50 text-slate-500 border-slate-200';
    }
  };

  const isRoleAuthorized = currentMember ? ['owner', 'admin', 'manager'].includes(currentMember.role) : true;

  return (
    <div id="lutrack-crm-workspace" className="space-y-5 font-sans pb-12 select-none">
      
      {/* SECTION 1 — CRM EXECUTIVE HEADER */}
      <div id="crm-exec-header" className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs transition duration-300">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest mb-1.5">
              <span>LUTRACK PLATFORM</span>
              <span>/</span>
              <span>WORKSPACE ENGINE</span>
              <span>/</span>
              <span className="text-indigo-600">CLIENT COMPLIANCE CRM</span>
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <Building2 className="h-5 w-5 text-indigo-600 shrink-0" />
              Operational Relationship Command
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Track business contract health, staff loads, burn rates, and project delivery risk indices within a secure Business Operating System.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg text-slate-600 font-extrabold flex items-center gap-1.5 shadow-3xs" title="RBAC Scoping Info">
              <ShieldAlert className="h-3 w-3 text-indigo-500" />
              ROLE: <span className="text-indigo-700 uppercase tracking-wider">{currentMember?.role || 'administrator'}</span>
              {!isRoleAuthorized && <span className="text-amber-600 text-[9px]">(READ-ONLY)</span>}
            </span>
            <button
              id="action-onboard-client"
              onClick={() => setIsClientOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-700 transition shadow-3xs hover:border-slate-300"
            >
              <Plus className="h-3.5 w-3.5 text-slate-500" /> Onboard Account
            </button>
            <button
              id="action-assemble-project"
              onClick={() => setIsProjectOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-3xs transition"
            >
              <Plus className="h-3.5 w-3.5" /> Assemble Pipeline
            </button>
          </div>
        </div>

        {/* Executive Real-time KPI summary belt */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 text-slate-700">
          <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-150/80 flex items-center gap-3">
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 shrink-0">
              <DollarSign className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono">Total Contract Value</p>
              <h3 className="text-sm font-extrabold text-slate-800 font-mono tracking-tight" suppressHydrationWarning>
                ${totalValue.toLocaleString('en-US')}
              </h3>
            </div>
          </div>

          <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-150/80 flex items-center gap-3">
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600 shrink-0">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono">Active Pipelines</p>
              <h3 className="text-sm font-extrabold text-slate-800 font-mono tracking-tight">
                {pipelineProjs} Projects
              </h3>
            </div>
          </div>

          <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-150/80 flex items-center gap-3">
            <div className="p-2 bg-amber-50 rounded-lg text-amber-600 shrink-0">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono">Warning Thresholds</p>
              <h3 className="text-sm font-extrabold text-slate-800 font-mono tracking-tight flex items-center gap-1">
                {warningCount} Accounts
                {warningCount > 0 && <span className="h-2 w-2 bg-amber-500 rounded-full animate-pulse" />}
              </h3>
            </div>
          </div>

          <div className="p-3 bg-rose-50/20 rounded-xl border border-rose-150/40 flex items-center gap-3">
            <div className="p-2 bg-rose-50 rounded-lg text-rose-600 shrink-0 animate-pulse">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono font-sans">Escalation Risks</p>
              <h3 className="text-sm font-extrabold text-rose-700 font-mono tracking-tight flex items-center gap-1.5">
                {riskCount} High Risk
                {riskCount > 0 && <span className="text-[9px] bg-rose-100 text-rose-700 px-1 py-0.2 rounded font-sans uppercase font-bold animate-pulse">CRITICAL</span>}
              </h3>
            </div>
          </div>
        </div>

        {/* CRM Unified Sorting and Filtering Console */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200/50">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search organizations, reps, communications..." 
                className="w-full bg-white border border-slate-200/80 rounded-lg text-xs pl-8 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-850"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Filter Manager */}
            <select
              value={filterManager}
              onChange={(e) => setFilterManager(e.target.value)}
              className="bg-white border border-slate-200/80 text-slate-705 text-xs py-1.5 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">All Managers</option>
              {members.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>

            {/* Filter Health */}
            <select
              value={filterHealth}
              onChange={(e) => setFilterHealth(e.target.value)}
              className="bg-white border border-slate-200/80 text-slate-705 text-xs py-1.5 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">All Health Scores</option>
              <option value="healthy">Healthy Only</option>
              <option value="warning">Warning Escalation</option>
              <option value="risk">High Delivery Risk</option>
            </select>

            {/* Filter Stage */}
            <select
              value={filterStage}
              onChange={(e) => setFilterStage(e.target.value)}
              className="bg-white border border-slate-200/80 text-slate-705 text-xs py-1.5 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">All Lifecycle Stages</option>
              <option value="lead">Pipeline Lead</option>
              <option value="onboarding">Client Onboarding</option>
              <option value="active">Active SLA Partner</option>
              <option value="stale">Stale Touchpoints</option>
              <option value="inactive">Archived Inactive</option>
            </select>
          </div>

          <div className="flex items-center gap-2 self-end shrink-0">
            <span className="text-[10px] font-mono font-bold text-slate-400 flex items-center gap-1">
              <Filter className="h-3 w-3" /> SORT BY:
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-white">
              {([
                { key: 'value', label: 'Value' },
                { key: 'health', label: 'Risk' },
                { key: 'projects', label: 'Projects' },
                { key: 'alphabetical', label: 'Name' }
              ] as const).map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setSortBy(opt.key)}
                  className={cn(
                    "px-2 py-1 text-[10px] font-bold rounded-md transition",
                    sortBy === opt.key ? "bg-indigo-50 text-indigo-700 shadow-3xs" : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            
            {(filterManager || filterHealth || filterStage || searchTerm) && (
              <button 
                onClick={() => {
                  setFilterHealth('');
                  setFilterManager('');
                  setFilterStage('');
                  setSearchTerm('');
                }}
                className="text-[10px] text-rose-600 hover:text-rose-800 font-extrabold flex items-center gap-0.5 px-1.5 py-1 bg-rose-50 border border-rose-100 rounded-md"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* CORE WORKSPACE GRID PANEL CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* SECTION 2 — ENTERPRISE CLIENT RELATIONSHIP DIRECTORY (SPAN 4) */}
        <div id="crm-client-directory-panel" className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs lg:col-span-4 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
              <Users className="h-4 text-indigo-600" />
              Client Directory
            </h3>
            <span className="text-[9px] bg-slate-100 border border-slate-150 text-slate-600 px-2 py-0.5 rounded-full font-mono font-bold tracking-tight">
              {filteredClients.length} ACCOUNTS
            </span>
          </div>

          <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
            {filteredClients.length === 0 ? (
              <div className="text-center py-12 bg-[#FAFAFA] rounded-xl border border-dashed border-slate-200">
                <Users className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-medium">No accounts found matching queries.</p>
              </div>
            ) : (
              filteredClients.map(cl => {
                const ext = clientExt[cl.id];
                const mgrMatched = members.find(m => m.id === ext?.managerId);
                const clProjects = projects.filter(p => p.client_id === cl.id);
                // Touchpoint freshness assessment
                const daysSinceTouchpoint = ext ? Math.round((referenceTime - new Date(ext.lastContactedAt).getTime()) / (1000 * 3600 * 24)) : 0;
                const isStale = daysSinceTouchpoint > 14;

                return (
                  <div 
                    key={cl.id} 
                    id={`client-card-${cl.id}`}
                    onClick={() => { setSelectedClientId(cl.id); setDrawerTab('overview'); }}
                    className={cn(
                      "group p-3 border rounded-xl hover:border-slate-350 transition-all hover:shadow-2xs cursor-pointer relative scroll-smooth",
                      selectedClientId === cl.id 
                        ? 'bg-slate-50/85 border-slate-350 shadow-3xs ring-1 ring-slate-100' 
                        : 'bg-[#FAFAFA] border-slate-200'
                    )}
                  >
                    {/* Status accent slice indicator */}
                    <div className={cn(
                      "absolute top-0 bottom-0 left-0 w-1.5 rounded-l-xl",
                      ext?.health === 'healthy' && 'bg-emerald-500',
                      ext?.health === 'warning' && 'bg-amber-500',
                      ext?.health === 'risk' && 'bg-rose-500 animate-pulse'
                    )} />

                    <div className="pl-2 space-y-2">
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-extrabold text-slate-800 tracking-tight truncate hover:text-indigo-600 transition" title={cl.companyName}>
                            {cl.companyName}
                          </h4>
                          <span className="text-[9px] text-slate-400 block font-mono font-semibold tracking-tight uppercase truncate">
                            REP: {cl.name}
                          </span>
                        </div>
                        <span className={cn(
                          "text-[8px] font-black px-1.5 py-0.5 border rounded uppercase font-mono shrink-0",
                          getHealthBadgeClass(ext?.health)
                        )}>
                          {ext?.health || 'healthy'}
                        </span>
                      </div>

                      {/* Brief numbers & manager context */}
                      <div className="grid grid-cols-2 gap-2 text-[10px] font-mono border-t border-slate-100/80 pt-2 text-slate-500">
                        <div>
                          <span className="text-slate-400 block font-sans text-[8px]">MANAGER</span>
                          <span className="font-bold text-slate-700 truncate block">
                            {mgrMatched ? mgrMatched.name : 'Unassigned'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-sans text-[8px]">CONTRACT VALUE</span>
                          <span className="font-extrabold text-indigo-700 block" suppressHydrationWarning>
                            ${ext?.contractValue ? ext.contractValue.toLocaleString('en-US') : '0'}
                          </span>
                        </div>
                      </div>

                      {/* Timeline fresh state check */}
                      <div className="flex items-center justify-between text-[9px] border-t border-slate-100/50 pt-1.5">
                        <div className="flex items-center gap-1 text-slate-400 font-mono font-bold">
                          <Briefcase className="h-3 w-3 text-slate-400 shrink-0" /> {clProjects.length} Pipelines
                        </div>
                        <span className={cn(
                          "font-mono font-bold",
                          isStale ? "text-rose-600 bg-rose-50 px-1 rounded animate-pulse" : "text-emerald-700 font-semibold"
                        )}>
                          {isStale ? `STALE (${daysSinceTouchpoint}d ago)` : `Fresh (${daysSinceTouchpoint}d ago)`}
                        </span>
                      </div>
                    </div>

                    {isRoleAuthorized && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if(confirm("Confirm account unboarding? This will archive relational active profiles.")) onDeleteClient(cl.id);
                        }}
                        className="absolute top-2 right-2 bg-white hover:bg-rose-50 border border-rose-100 text-rose-500 p-1 rounded-md opacity-0 group-hover:opacity-100 transition duration-150"
                        title="Unboard client"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* SECTION 3 — MAIN PANEL: RELATIONAL PROJECT PIPELINE ROW GRID (SPAN 5) */}
        <div id="crm-project-operations-panel" className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs lg:col-span-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
              <Layers className="h-4 text-emerald-600" />
              Relational Projects Grid
            </h3>
            <span className="text-[9px] bg-emerald-50 border border-emerald-150 text-emerald-700 px-2 py-0.5 rounded-full font-mono font-bold">
              {visibleProjects.length} ACTIVE PIPES
            </span>
          </div>

          <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
            {visibleProjects.length === 0 ? (
              <div className="text-center py-12 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                <Briefcase className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-medium">No project frameworks established.</p>
              </div>
            ) : (
              visibleProjects.map(p => {
                const cl = clients.find(c => c.id === p.client_id);
                const ext = projExt[p.id];
                const clientHealthClass = cl ? getHealthBadgeClass(clientExt[cl.id]?.health) : "";
                
                // Get task counters
                const pt = UnifiedTaskStore.getTasksByProject(p.id);
                const doneCount = pt.filter(t => t.status_id === 'st-completed' || t.status_id === 'st-sy-completed' || t.status_id.includes('complete')).length;
                const progressPct = pt.length > 0 ? Math.round((doneCount / pt.length) * 100) : 0;
                const outstandingBlockersCount = getProjectBlockers(p.id);

                return (
                  <div 
                    key={p.id}
                    id={`project-card-${p.id}`}
                    className="p-3.5 bg-white border border-slate-200/90 rounded-xl hover:shadow-2xs transition hover:border-slate-300 relative group space-y-3"
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{p.name}</h4>
                        <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5 leading-relaxed">{p.description}</p>
                      </div>
                      <span className={cn(
                        "text-[8px] font-black px-1.5 py-0.5 border rounded uppercase font-mono tracking-wider shrink-0",
                        p.status === 'active' && 'bg-emerald-50 text-emerald-800 border-emerald-150',
                        p.status === 'planning' && 'bg-blue-50 text-blue-700 border-blue-150',
                        p.status === 'in_review' && 'bg-amber-50 text-amber-700 border-amber-110',
                        p.status === 'on_hold' && 'bg-rose-50 text-rose-700 border-rose-110'
                      )}>
                        {ext?.phase ||  'Execution'}
                      </span>
                    </div>

                    {/* Client Connection Link badge */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {cl ? (
                        <div 
                          onClick={() => { setSelectedClientId(cl.id); setDrawerTab('projects'); }}
                          className="inline-flex items-center gap-1 text-[10px] bg-slate-50 hover:bg-slate-100 text-indigo-700 border border-slate-150 rounded-md px-2 py-0.5 cursor-pointer font-bold transition shadow-3xs"
                        >
                          <Building2 className="h-3 w-3 text-indigo-500" />
                          {cl.companyName}
                          <ChevronRight className="h-3 w-3 text-slate-400" />
                        </div>
                      ) : (
                        <span className="text-[9px] bg-slate-100 border text-slate-500 font-mono px-2 py-0.5 rounded-md font-bold">INTERNAL PIPELINE</span>
                      )}

                      {outstandingBlockersCount > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-[9px] bg-rose-50 border border-rose-200 text-rose-700 px-2 py-0.5 rounded-md font-bold animate-pulse">
                          <Lock className="h-3 w-3 text-rose-600" />
                          {outstandingBlockersCount} Blockers
                        </span>
                      )}
                    </div>

                    {/* Highly relation budget allocation meter */}
                    <div className="grid grid-cols-3 gap-2 text-[10px] font-mono text-slate-500 border-t border-b border-slate-100 py-2 bg-slate-50/50 px-2 rounded-lg">
                      <div>
                        <span className="text-slate-400 block font-sans text-[8px]">FUNDS CAPITAL</span>
                        <span className="font-bold text-slate-700 block" suppressHydrationWarning>
                          ${p.budget ? p.budget.toLocaleString('en-US') : '0.00'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-sans text-[8px]">BURN SPEED</span>
                        <span className={cn(
                          "font-bold block",
                          (ext?.burnRate || 75) > 100 ? "text-rose-600" : "text-emerald-700"
                        )}>
                          {ext?.burnRate || 75}% Fwd
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-sans text-[8px]">TARGET DATE</span>
                        <span className="font-bold block text-slate-600">
                          {p.end_date || 'N/A'}
                        </span>
                      </div>
                    </div>

                    {/* Completed workflow steps meter */}
                    <div className="space-y-1 pt-0.5">
                      <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 font-bold">
                        <span>Workflow Task Compliance</span>
                        <span className="text-indigo-600">{progressPct}% ({doneCount}/{pt.length})</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className={cn(
                          "h-full rounded-full transition-all duration-300",
                          progressPct === 100 ? "bg-emerald-600" : "bg-indigo-600"
                        )} style={{ width: `${progressPct}%` }} />
                      </div>
                    </div>

                    {isRoleAuthorized && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if(confirm("Permanently delete project pipeline?")) onDeleteProject(p.id);
                        }}
                        className="absolute top-2 right-2 bg-white hover:bg-rose-50 border border-rose-100 text-rose-500 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition duration-150"
                        title="Delete project"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* SECTION 4 — CRM OPERATIONAL SIDEBAR (SPAN 3) */}
        <div id="crm-operational-sidebar" className="lg:col-span-3 space-y-4">
          
          {/* Activity Alerts Warning Panel */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-rose-500" />
              Workflow Warnings
            </h3>

            <div className="space-y-2 text-[10px] leading-relaxed">
              {staleAccounts.length > 0 && (
                <div className="p-2 border border-rose-200/60 bg-rose-50/50 rounded-xl flex gap-1.5 text-rose-800">
                  <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0" />
                  <div>
                    <span className="font-extrabold block">Communication Decay</span>
                    <span>{staleAccounts.length} clients have gone 14+ days without operational touchpoints.</span>
                  </div>
                </div>
              )}

              {Object.keys(clientExt).some(id => clientExt[id]?.health === 'risk') && (
                <div className="p-2 border border-amber-250 bg-amber-50/50 rounded-xl flex gap-1.5 text-amber-900">
                  <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
                  <div>
                    <span className="font-extrabold block">High Delivery Risk</span>
                    <span>SLA partner health anomalies require mitigation. Update Client stages below.</span>
                  </div>
                </div>
              )}

              {projects.some(p => (projExt[p.id]?.burnRate || 0) > 100) && (
                <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl flex gap-1.5 text-slate-600">
                  <TrendingUp className="h-4 w-4 text-indigo-500 shrink-0" />
                  <div>
                    <span className="font-extrabold block">Excessive Capital Burn</span>
                    <span>Certain project queues exceed standard milestone outlays.</span>
                  </div>
                </div>
              )}

              {staleAccounts.length === 0 && !Object.keys(clientExt).some(id => clientExt[id]?.health === 'risk') && (
                <div className="p-3 text-center bg-emerald-50/50 border border-emerald-100 rounded-xl text-emerald-800">
                  <CheckCircle className="h-6 w-6 text-emerald-500 mx-auto mb-1" />
                  <p className="font-bold">Operations Stable</p>
                  <p className="text-[9px] text-emerald-600 select-none mt-0.5">All customer accounts, delivery paths, and SLAs are within target standard parameters.</p>
                </div>
              )}
            </div>
          </div>

          {/* Account Manager Capacity Board */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2.5">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <UserCheck className="h-4 w-4 text-indigo-500 font-bold" />
              SLA Owner Allocation
            </h3>
            
            <div className="space-y-2">
              {members.length === 0 ? (
                <p className="text-[10px] text-slate-400 italic">No workspace team members present.</p>
              ) : (
                members.map(m => {
                  const load = managerLoads[m.id] || { projects: 0 };
                  const isLoadOverloaded = load.projects >= 3;
                  return (
                    <div key={m.id} className="flex items-center justify-between text-xs p-1.5 hover:bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="h-6 w-6 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-700 shrink-0">
                          {m.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-slate-700 font-medium truncate">{m.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={cn(
                          "text-[9px] px-1.5 py-0.5 rounded-full font-mono font-bold",
                          isLoadOverloaded ? "bg-rose-100 text-rose-700 animate-pulse" : "bg-slate-100 text-slate-650"
                        )}>
                          {load.projects} active
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Revenue distribution breakdown pie */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3 font-mono text-[10px]">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5 font-sans">
              <TrendingUp className="h-4 w-4 text-indigo-600" />
              Revenue Snapshot
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-450 font-sans">ACTIVE TCV POOL:</span>
                <span className="font-extrabold text-slate-800" suppressHydrationWarning>
                  ${totalValue.toLocaleString('en-US')}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-450 font-sans">SLA SAFE REVENUE:</span>
                <span className="font-bold text-emerald-700 font-semibold" suppressHydrationWarning>
                  ${clients.filter(c => clientExt[c.id]?.health === 'healthy').reduce((s, c) => s + (clientExt[c.id]?.contractValue || 0), 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between pb-1">
                <span className="text-slate-450 font-sans text-rose-600">AT RISK REVENUE:</span>
                <span className="font-bold text-rose-600" suppressHydrationWarning>
                  ${clients.filter(c => clientExt[c.id]?.health === 'risk').reduce((s, c) => s + (clientExt[c.id]?.contractValue || 0), 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* SECTION 5 — CLIENT DETAIL DRAWER / SLIDING PANEL */}
      {clientDetail && activeClientExt && (
        <div id="crm-client-detail-drawer" className="fixed inset-y-0 right-0 w-full sm:max-w-2xl bg-white shadow-2xl border-l border-slate-200/80 z-50 flex flex-col transition-all overflow-hidden">
          
          {/* Drawer Title Section */}
          <div className="p-5 border-b border-slate-150 bg-slate-50 flex items-start justify-between">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[9px] bg-indigo-50 border border-indigo-150 text-indigo-700 font-mono font-bold px-2 py-0.5 rounded-full uppercase">
                  CRM PORTFOLIO FILE
                </span>
                <span className={cn(
                  "text-[9px] font-mono font-extrabold px-2 py-0.5 border rounded-full uppercase",
                  getHealthBadgeClass(activeClientExt.health)
                )}>
                  SLA HEALTH: {activeClientExt.health}
                </span>
              </div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight truncate">{clientDetail.companyName}</h2>
              <p className="text-xs text-slate-500 font-mono">ID Telemetry: {clientDetail.id} • Registered rep: {clientDetail.name}</p>
            </div>
            
            <button 
              onClick={() => setSelectedClientId(null)} 
              className="p-1 text-slate-400 hover:text-slate-700 bg-white border border-slate-200 hover:border-slate-350 rounded-lg shadow-3xs transition shrink-0"
              title="Close Panel"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Drawer tab selections */}
          <div className="flex border-b border-slate-150 px-3 bg-[#FAFAFA] text-xs font-semibold shrink-0">
            {([
              { id: 'overview', label: 'Financials & SLA', icon: DollarSign },
              { id: 'projects', label: 'Pipelines & Tasks', icon: Layers },
              { id: 'timeline', label: 'Operational Touchpoints', icon: Activity },
              { id: 'docs', label: 'SOPs Compliance', icon: BookOpen }
            ] as const).map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setDrawerTab(tab.id)}
                  className={cn(
                    "flex items-center gap-1 py-3 px-3 transition border-b-2 font-bold",
                    drawerTab === tab.id 
                      ? "border-indigo-600 text-indigo-600 bg-white" 
                      : "border-transparent text-slate-505 hover:text-slate-800 hover:border-slate-200"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 text-slate-450 shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Drawer tab content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            
            {/* TAB A: OVERVIEW & GENERAL SLA CONFIG */}
            {drawerTab === 'overview' && (
              <div className="space-y-4 text-xs">
                
                {/* Contract value slider & Manager Selector */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">SLA Account Overseer</label>
                    <select
                      id="drawer-manager-select"
                      value={activeClientExt.managerId}
                      onChange={(e) => updateClientManager(clientDetail.id, e.target.value)}
                      className="w-full bg-white border border-slate-200 text-xs py-1.5 px-2.5 rounded-lg text-slate-700 font-bold focus:ring-1 focus:ring-indigo-500"
                    >
                      {members.map(m => (
                        <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                      ))}
                    </select>
                    <span className="text-[9px] text-slate-400 block leading-relaxed italic">Assigned team member will represent this accounts compliance workflow review audits.</span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">Lifecycle Stage</label>
                    <select
                      value={activeClientExt.stage}
                      onChange={(e) => updateClientStage(clientDetail.id, e.target.value as any)}
                      className="w-full bg-white border border-slate-200 text-xs py-1.5 px-2.5 rounded-lg text-slate-700 font-bold focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="lead">Pipeline Lead</option>
                      <option value="contacted">First Contact Logged</option>
                      <option value="onboarding">Corporate Onboarding Phase</option>
                      <option value="active">Active SLA Enforcing</option>
                      <option value="stale">Stale Touchpoint Flag</option>
                      <option value="inactive">Archived Inactive</option>
                    </select>
                    <span className="text-[9px] text-slate-400 block leading-relaxed italic">Directly segments account visibility across multi-tenant filters.</span>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/90 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-550 block">Contract Capital Target SLA</span>
                    <span className="font-mono text-xs font-black text-indigo-700" suppressHydrationWarning>
                      ${activeClientExt.contractValue.toLocaleString()} TCV
                    </span>
                  </div>
                  <input 
                    type="range" 
                    min="10000" 
                    max="300000" 
                    step="5000"
                    value={activeClientExt.contractValue}
                    onChange={(e) => updateClientVal(clientDetail.id, Number(e.target.value))}
                    className="w-full accent-indigo-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] text-slate-450 font-mono">
                    <span>$10,000 BASE</span>
                    <span>$150,000 MID</span>
                    <span>$300,000 MAX</span>
                  </div>
                </div>

                {/* Status Adjuster */}
                <div className="p-4 border border-slate-200/80 rounded-xl space-y-3">
                  <h4 className="font-extrabold text-[#1a1a1a]">Assess Operation SLA Delivery Status</h4>
                  <p className="text-[10px] text-slate-500">Is this partner performing as expected in their pipelines? High delivery risk flags automatic workflow warning banners.</p>
                  
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {(['healthy', 'warning', 'risk'] as const).map(h => (
                      <button
                        key={h}
                        onClick={() => updateClientHealth(clientDetail.id, h)}
                        className={cn(
                          "py-2 px-1 rounded-lg border text-xs font-bold uppercase transition",
                          activeClientExt.health === h 
                            ? getHealthBadgeClass(h) + " ring-1 ring-offset-1 ring-slate-100"
                            : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                        )}
                      >
                        {h}
                      </button>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-slate-450 shrink-0" /> Last touchpoint recorded: <span className="font-extrabold text-slate-600">{activeClientExt.lastContactedAt}</span>
                  </div>
                </div>

                {/* Fast Workflow Seed Preset and CRM Operations Checklist */}
                <div className="p-4 bg-indigo-50/45 border border-indigo-150/60 rounded-xl space-y-3">
                  <h4 className="font-black text-indigo-900 text-xs flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-indigo-600" />
                    Automate LuTrack Project Setup Presets
                  </h4>
                  <p className="text-[10px] text-indigo-750 leading-relaxed">
                    Instantly deploy preset onboarding workflows, baseline financial metrics, and a corporate SLA agreement checklist for {clientDetail.companyName} with one click.
                  </p>
                  <button
                    onClick={() => {
                      handleTriggerWorkflowSeed(clientDetail.id);
                      alert("Standard corporate CRM alignment project successfully established! Live stats and touchpoints revised.");
                    }}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] uppercase tracking-wider font-extrabold py-2 px-3 rounded-lg shadow-3xs transition"
                  >
                    Generate standard operational workflows
                  </button>
                </div>
              </div>
            )}

            {/* TAB B: ACTIVE PROJECT PIPELINES & DIRECT TASKS LIST */}
            {drawerTab === 'projects' && (() => {
              const clProjs = projects.filter(p => p.client_id === clientDetail.id);
              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest">Linked Active Pipelines ({clProjs.length})</h4>
                  </div>

                  {clProjs.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                      <Briefcase className="h-7 w-7 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs text-slate-400 font-medium">No projects currently linked to this client account.</p>
                      <button
                        onClick={() => {
                          setPClientId(clientDetail.id);
                          setIsProjectOpen(true);
                        }}
                        className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-2.5 py-1 rounded-md"
                      >
                        + Assemble New Project
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {clProjs.map(p => {
                        const pt = UnifiedTaskStore.getTasksByProject(p.id);
                        const progress = pt.length > 0 ? Math.round((pt.filter(t => t.status_id.includes('complete')).length / pt.length) * 100) : 0;
                        const blCount = getProjectBlockers(p.id);
                        return (
                          <div key={p.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                            <div className="flex justify-between items-start">
                              <div>
                                <h5 className="font-extrabold text-slate-800 text-xs">{p.name}</h5>
                                <span className="text-[9px] text-slate-400 block font-mono">End: {p.end_date || 'N/A'}</span>
                              </div>
                              <span className="text-[9px] bg-white border px-1.5 py-0.2 rounded font-mono font-bold text-slate-650 uppercase">
                                {p.status}
                              </span>
                            </div>

                            <p className="text-[10px] text-slate-550 leading-relaxed line-clamp-2">{p.description}</p>

                            <div className="flex items-center justify-between text-[10px] font-mono border-t border-slate-150 pt-2">
                              <span>Tasks Progress: <strong className="text-indigo-600">{progress}%</strong></span>
                              {blCount > 0 && (
                                <span className="text-rose-600 font-bold animate-pulse flex items-center gap-0.5">
                                  <Lock className="h-3 w-3" /> {blCount} active blockers
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* TAB C: OPERATIONAL TIMELINE / TOUCHPOINT TRACKER */}
            {drawerTab === 'timeline' && (
              <div className="space-y-4">
                <div className="border border-slate-200 p-4 rounded-xl space-y-3 bg-[#FAFAFA]">
                  <h4 className="text-xs font-black text-slate-705 uppercase tracking-wider">Log Communication Touchpoint Notes</h4>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-slate-405 font-bold font-mono text-[10px]">COMS MEDIUM:</span>
                      <div className="flex items-center gap-2">
                        {([
                          { key: 'call', label: 'Phone Call' },
                          { key: 'email', label: 'E-Mail' },
                          { key: 'meeting', label: 'Gov Meeting' },
                          { key: 'note', label: 'Misc Note' }
                        ] as const).map(logOpt => (
                          <label key={logOpt.key} className="flex items-center gap-1 cursor-pointer">
                            <input 
                              type="radio" 
                              name="log-medium" 
                              checked={newLogType === logOpt.key}
                              onChange={() => setNewLogType(logOpt.key)}
                              className="text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                            />
                            <span className="font-bold text-slate-650 text-[10px]">{logOpt.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <textarea 
                      placeholder="Type details of operational intake summary, milestone signs or escalations..."
                      value={newLogText}
                      onChange={(e) => setNewLogText(e.target.value)}
                      rows={2}
                      className="w-full bg-white border border-slate-200 rounded-lg text-xs p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
                    />

                    <div className="flex justify-end gap-1.5">
                      <button 
                        onClick={() => setNewLogText('')}
                        className="px-2.5 py-1 text-[10px] font-bold text-slate-500 hover:text-slate-700 bg-white border border-slate-150 rounded-md"
                      >
                        Reset
                      </button>
                      <button 
                        onClick={() => handleAddLog(clientDetail.id)}
                        className="px-3 py-1 text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md"
                      >
                        Record Touchpoint
                      </button>
                    </div>
                  </div>
                </div>

                {/* Timeline display */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                    <Activity className="h-4 w-4 text-slate-450" />
                    Historic SLA Alignment Timeline
                  </h4>

                  <div className="border border-slate-150/80 rounded-xl divide-y divide-slate-150 overflow-hidden bg-white">
                    {activeClientExt.notes.map(note => (
                      <div key={note.id} className="p-3 text-xs space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="font-extrabold text-indigo-700 uppercase tracking-wider">{note.type}</span>
                          <span className="text-slate-400">{new Date(note.created_at).toLocaleString().split(',')[0]}</span>
                        </div>
                        <p className="text-slate-700 leading-relaxed font-medium">{note.content}</p>
                        <p className="text-[9px] text-slate-400 font-mono">Registered by: <span className="font-extrabold">{note.created_by_name}</span></p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB D: KNOWLEDGE COMPLIANCE & SOP DOCUMENTS */}
            {drawerTab === 'docs' && (
              <div className="space-y-4">
                
                {/* Add new Document SOP brief */}
                <div className="border border-slate-250 p-4 rounded-xl space-y-2 bg-[#FAFAFA]">
                  <h4 className="text-xs font-black text-slate-705 uppercase tracking-wider">Publish New SLA Agreement SOP Brief</h4>
                  
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[9px] font-bold text-slate-500 block mb-1">DOC TITLE</label>
                        <input
                          type="text"
                          placeholder="e.g. Compliance SOP Annexure 2"
                          value={newDocTitle}
                          onChange={(e) => setNewDocTitle(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-md text-[11px] px-2 py-1 text-slate-800 font-medium"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-bold text-slate-500 block mb-1">COMPLIANCE CATEGORY</label>
                        <select
                          value={newDocCategory}
                          onChange={(e) => setNewDocCategory(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-md text-[11px] py-1 text-slate-800 font-medium px-2"
                        >
                          <option value="SLA">Service Level Agreement (SLA)</option>
                          <option value="Onholding">Governance Checklist</option>
                          <option value="Security">Security Protocol Audit</option>
                          <option value="Contract">Business Scope Charter</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block mb-1">MARKDOWN SOP CONTENT</label>
                      <textarea
                        placeholder="#### Policy Directives..."
                        value={newDocContent}
                        onChange={(e) => setNewDocContent(e.target.value)}
                        rows={3}
                        className="w-full bg-white border border-slate-200 rounded-md text-xs p-2 text-slate-800 font-medium font-mono"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        onClick={() => handleAddDoc(clientDetail.id)}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-lg uppercase transition"
                      >
                        Publish & Sign SOP
                      </button>
                    </div>
                  </div>
                </div>

                {/* Docs display */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest">Active SOP Compliance Documents ({activeClientExt.documents.length})</h4>
                  
                  {activeClientExt.documents.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No custom governance charters signed.</p>
                  ) : (
                    activeClientExt.documents.map(doc => (
                      <div key={doc.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 relative">
                        <div className="flex justify-between items-start pr-8">
                          <div>
                            <span className="text-[8px] bg-slate-200/80 border text-slate-700 font-mono font-bold px-1.5 py-0.2 rounded uppercase">
                              {doc.category}
                            </span>
                            <h5 className="font-extrabold text-slate-800 text-xs mt-1">{doc.title}</h5>
                          </div>
                        </div>

                        <p className="text-[10px] text-slate-600 font-mono whitespace-pre-wrap bg-white border border-slate-100 p-2 rounded-md leading-relaxed">
                          {doc.content}
                        </p>

                        <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 border-t border-slate-150 pt-2">
                          <span>Signed: <strong className="text-slate-600">{doc.signedBy || 'Security Engine'}</strong></span>
                          <span>Dated {new Date(doc.created_at).toLocaleDateString()}</span>
                        </div>

                        <button
                          onClick={() => {
                            if(confirm("Permanently strip this document from client compliance folder?")) handleDeleteDoc(clientDetail.id, doc.id);
                          }}
                          className="absolute top-3 right-3 text-rose-500 hover:bg-rose-50 p-1.5 border border-transparent hover:border-rose-100 rounded-md"
                          title="Revoke document"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

              </div>
            )}

          </div>

          <div className="p-4 bg-slate-100 border-t border-slate-200 text-right shrink-0">
            <button 
              onClick={() => setSelectedClientId(null)} 
              className="px-4 py-1.5 bg-[#454A53] hover:bg-slate-800 text-white text-xs font-semibold rounded-lg"
            >
              Sync Compliance File
            </button>
          </div>

        </div>
      )}

      {/* DIALOG 1: COMPACT ONBOARD CLIENT DIALOG */}
      {isClientOpen && (
        <div id="onboard-client-modal" className="fixed inset-0 bg-slate-900/40 backdrop-blur-3xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-150 shadow-2xl max-w-md w-full p-5 space-y-4 animate-in duration-100">
            <div className="flex items-center justify-between border-b border-slate-105 pb-3">
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <Users className="h-4.5 w-4.5 text-indigo-600" />
                Onboard Enterprise Client / Partner
              </h3>
              <button onClick={() => setIsClientOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleClientSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="text-[10px] font-black text-slate-500 block mb-1">Company / Organization *</label>
                <input
                  id="client-comp-name"
                  type="text"
                  placeholder="e.g. OmniCorp Logistics Platform"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
                  value={cCompany}
                  onChange={(e) => setCCompany(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-500 block mb-1">Representative Name *</label>
                <input
                  id="client-rep-name"
                  type="text"
                  placeholder="e.g. Jonathan Stark, CEO"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-black text-slate-500 block mb-1">E-Mail Address</label>
                  <input
                    type="email"
                    placeholder="rep@corporation.com"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-850 py-2 px-3 rounded-lg text-slate-800 font-medium"
                    value={cEmail}
                    onChange={(e) => setCEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 block mb-1">Secure Line Phone</label>
                  <input
                    type="text"
                    placeholder="+1 (415) 555-0155"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-850 py-2 px-3 rounded-lg text-slate-800 font-medium"
                    value={cPhone}
                    onChange={(e) => setCPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-black text-slate-500 block mb-0.5">SLA Manager Allocation</label>
                  <select
                    value={cManagerSelected}
                    onChange={(e) => setCManagerSelected(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 py-1.5 px-2 rounded-lg text-slate-800 font-medium"
                  >
                    <option value="">Select Overseer...</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-500 block mb-0.5">Status Perspective</label>
                  <select
                    value={cStatus}
                    onChange={(e) => setCStatus(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 py-1.5 px-2 rounded-lg text-slate-850 font-medium"
                  >
                    <option value="active">Active SLA Client</option>
                    <option value="lead">Pipeline Lead</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-500 block mb-1">Contract Value SLA Estimation ($)</label>
                <input
                  type="number"
                  step="5000"
                  placeholder="50000"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 py-2 px-3 rounded-lg text-xs tracking-wide font-mono font-bold"
                  value={cContractValue}
                  onChange={(e) => setCContractValue(Number(e.target.value))}
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-150 pt-3">
                <button
                  type="button"
                  onClick={() => setIsClientOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-3xs transition"
                >
                  Establish Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DIALOG 2: COMPACT ASSEMBLE PROJECT PIPELINE MODAL */}
      {isProjectOpen && (
        <div id="assemble-project-modal" className="fixed inset-0 bg-slate-900/40 backdrop-blur-3xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-150 shadow-2xl max-w-lg w-full p-5 space-y-4 animate-in duration-100">
            <div className="flex items-center justify-between border-b border-slate-105 pb-3">
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                <Layers className="h-4.5 w-4.5 text-emerald-600" />
                Assemble Project Pipeline Frame
              </h3>
              <button onClick={() => setIsProjectOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleProjectSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="text-[10px] font-black text-slate-505 block mb-1">Project Alignment Name *</label>
                <input
                  id="project-field-name"
                  type="text"
                  placeholder="e.g. SEC-SLA Workspace Audit Roadmap"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-505 block mb-1">Operational Description</label>
                <textarea
                  id="project-field-desc"
                  placeholder="Map out key milestones, response audits, and deployment milestones..."
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 py-1.5 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-black text-slate-505 block mb-0.5">Link Customer Account</label>
                  <select
                    value={pClientId}
                    onChange={(e) => setPClientId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 py-1.5 px-2 rounded-lg text-slate-800 font-semibold"
                  >
                    <option value="">Internal Scope Alignment</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.companyName}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-505 block mb-0.5">Setup Phase</label>
                  <select
                    value={pPhase}
                    onChange={(e) => setPPhase(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 py-1.5 px-2 rounded-lg text-slate-800 font-semibold"
                  >
                    <option value="Discovery">Discovery Frame</option>
                    <option value="Planning">Planning Sprint</option>
                    <option value="Execution">High Burn Execution</option>
                    <option value="Review">Operational Review Audit</option>
                    <option value="Closeout">Post-Delivery Closeout</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-black text-slate-505 block mb-0.5">Operational Budget Capital ($)</label>
                  <input
                    type="number"
                    value={pBudget}
                    step="1000"
                    onChange={(e) => setPBudget(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-lg font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-505 block mb-0.5">Pipeline Status</label>
                  <select
                    value={pStatus}
                    onChange={(e) => setPStatus(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 py-1.5 px-2 rounded-lg text-slate-850 font-semibold"
                  >
                    <option value="planning">Planning Phase</option>
                    <option value="active">Active Sprint</option>
                    <option value="in_review">Audit Evaluation</option>
                    <option value="on_hold">On Hold</option>
                    <option value="completed">Completed Terminated</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black text-slate-505 block mb-0.5">Start Date</label>
                  <input
                    type="date"
                    className="w-full bg-slate-50 border border-slate-200 py-1 px-2.5 rounded-lg text-[11px] font-mono font-bold"
                    value={pStart}
                    onChange={(e) => setPStart(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-550 block mb-0.5">SLA Delivery Deadline</label>
                  <input
                    type="date"
                    className="w-full bg-slate-50 border border-slate-200 py-1 px-2.5 rounded-lg text-[11px] font-mono font-bold"
                    value={pEnd}
                    onChange={(e) => setPEnd(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-150 pt-3">
                <button
                  type="button"
                  onClick={() => setIsProjectOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-3xs transition"
                >
                  Assemble Framework
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
