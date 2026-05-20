'use client';

import React, { useState, useEffect } from 'react';
import { 
  motion, 
  AnimatePresence 
} from 'motion/react';
import { 
  Sparkles, 
  ArrowRight, 
  Check, 
  ChevronRight, 
  Layers, 
  KanbanSquare, 
  Users, 
  FileText, 
  ShieldCheck, 
  TrendingUp, 
  Cpu, 
  Lock, 
  ArrowUpRight, 
  Database, 
  Activity, 
  Plus, 
  Play, 
  Briefcase, 
  DollarSign, 
  Sliders, 
  HelpCircle, 
  Globe, 
  CheckCircle2, 
  AlertTriangle,
  RefreshCw,
  LogOut,
  AppWindow,
  Zap,
  Building2
} from 'lucide-react';
import { Workspace, WorkspaceMember, Task, Client, Project, TaskStatus } from '../lib/types';
import { generateId, LuTrackDB } from '../lib/store';

interface LandingPageProps {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  onWorkspaceCreated: (newWs: Workspace) => void;
  onEnterWorkspace: () => void;
  onSelectWorkspace: (ws: Workspace) => void;
}

export function LandingPage({ 
  workspaces, 
  activeWorkspace, 
  onWorkspaceCreated, 
  onEnterWorkspace,
  onSelectWorkspace
}: LandingPageProps) {
  // Navigation & Interactive states
  const [activePreviewTab, setActivePreviewTab] = useState<'crm' | 'execution' | 'ai' | 'governance'>('execution');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annually'>('annually');
  const [seatsCount, setSeatsCount] = useState<number>(15);
  
  // Interactive Showcases states
  // 1. Kanban interactive state
  const [kanbanTasks, setKanbanTasks] = useState<Array<{id: string, title: string, priority: 'High' | 'Medium' | 'Low', status: 'Backlog' | 'In Progress' | 'Completed', assignee: string}>>([
    { id: 't-1', title: 'Obtain Clinical HVAC Clearances', priority: 'High', status: 'In Progress', assignee: 'Dang Kiem' },
    { id: 't-2', title: 'Structural Seismic Verification', priority: 'High', status: 'Backlog', assignee: 'Marcus Aurelius' },
    { id: 't-3', title: 'RFP Proposal Draft Submission', priority: 'Medium', status: 'Completed', assignee: 'Elena Vance' },
    { id: 't-4', title: 'Configure Multi-grid Solar Cells', priority: 'High', status: 'Backlog', assignee: 'System Automator' }
  ]);
  const [workloadCapacity, setWorkloadCapacity] = useState<number>(85);

  // 2. CRM State
  const [crmClients, setCrmClients] = useState<Array<{id: string, name: string, status: 'active' | 'lead', budget: number, health: 'health-green' | 'health-warn'}>>([
    { id: 'c-1', name: 'Apex Clinical Systems', status: 'active', budget: 485000, health: 'health-green' },
    { id: 'c-2', name: 'Solaris energy Solutions', status: 'active', budget: 290000, health: 'health-warn' },
    { id: 'c-3', name: 'Riverfront Realty Dev', status: 'lead', budget: 120000, health: 'health-green' }
  ]);

  // 3. Document selector state
  const [selectedDocId, setSelectedDocId] = useState<'doc-sec' | 'doc-hvac' | 'doc-disast'>('doc-sec');
  const docContents = {
    'doc-sec': {
      title: 'BOS Enterprise RBAC Policy Standards v4.2',
      category: 'Compliance & Safety',
      summary: 'Establishes absolute security compartmentalization rules. All manager elevations require high-tier visual signature stamps and prompt background review.',
      aiReview: '100% compliant with ISO-27001 cybersecurity frameworks.'
    },
    'doc-hvac': {
      title: 'Clinical Grade Cleanroom Air-Exchange Directives',
      category: 'SOP Operational SOP',
      summary: 'HEPA filters must experience structural static pressure monitoring every 12 hours. Operational logs must archive directly into persistent databases.',
      aiReview: 'Matches clinical certification criteria protocols.'
    },
    'doc-disast': {
      title: 'Disaster Recovery Contingency & Failure Offramps',
      category: 'Business Continuity',
      summary: 'In event of grid failure, backup systems trigger secondary microgrid routing. Staff are reassigned via automatic notification alerts.',
      aiReview: 'Mitigates 94% of operational risk factors.'
    }
  };

  // 4. AI simulator recommendation state
  const [aiRecommendationApplied, setAiRecommendationApplied] = useState(false);
  const [procurementStaff, setProcurementStaff] = useState(4);
  const [fieldOpsStaff, setFieldOpsStaff] = useState(8);
  const [projectRisk, setProjectRisk] = useState<'High Risk' | 'Optimal Status'>('High Risk');

  // 5. Governance active role showcase
  const [selectedGovRole, setSelectedGovRole] = useState<'owner' | 'admin' | 'manager' | 'member'>('admin');
  const rolePermissions = {
    owner: { title: 'Enterprise Owner', caps: ['Configure Global Billing', 'Override CRM Master Toggles', 'Revoke Admin Certificates', 'Publish Compliance Directives'] },
    admin: { title: 'Operational Admin', caps: ['Reassign Shared Workload', 'Add custom Status Pipelines', 'Approve Project Budgets', 'Modify Team Assignments'] },
    manager: { title: 'Execution Manager', caps: ['Create Tasks & Client Files', 'Compile Performance Reports', 'Revise SOP Guides', 'Approve Deliverables'] },
    member: { title: 'Workflow Executer', caps: ['Update Assignee Status', 'Write SOP comments', 'Log Workspace Hours', 'Access Knowledge Base'] }
  };

  // Login & Registration Modals/Flows
  const [authMode, setAuthMode] = useState<'none' | 'login' | 'register'>('none');
  const [onboardingStep, setOnboardingStep] = useState<number>(1);
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regWorkspaceName, setRegWorkspaceName] = useState('');
  const [regIndustry, setRegIndustry] = useState('Construction & Engineering');
  const [regSponsorRole, setRegSponsorRole] = useState('Workspace Owner');
  const [regEnabledModules, setRegEnabledModules] = useState({
    crm: true,
    tasks: true,
    wiki: true,
    ai: true,
    governance: true
  });

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Auto-cycle preview tabs to make the landing page feel alive!
  useEffect(() => {
    if (authMode !== 'none') return; // Pause auto cycle during auth interaction
    const interval = setInterval(() => {
      setActivePreviewTab((prev) => {
        if (prev === 'execution') return 'crm';
        if (prev === 'crm') return 'ai';
        if (prev === 'ai') return 'governance';
        return 'execution';
      });
    }, 8000);
    return () => clearInterval(interval);
  }, [authMode]);

  const handleApplyAiRecommendation = () => {
    if (aiRecommendationApplied) return;
    setAiRecommendationApplied(true);
    setProcurementStaff(2);
    setFieldOpsStaff(10);
    setProjectRisk('Optimal Status');
  };

  const handeResetAiRecommendation = () => {
    setAiRecommendationApplied(false);
    setProcurementStaff(4);
    setFieldOpsStaff(8);
    setProjectRisk('High Risk');
  };

  const handleDragTaskStatus = (id: string, newStatus: 'Backlog' | 'In Progress' | 'Completed') => {
    setKanbanTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
    
    // Dynamically adjust workload capacity score for realism
    setTimeout(() => {
      const activeCount = kanbanTasks.filter(t => t.status === 'In Progress').length;
      setWorkloadCapacity(Math.min(95, 60 + activeCount * 12));
    }, 100);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail || !regPassword || !regWorkspaceName) {
      alert("Please fill in all details to provision your enterprise operating system workspace.");
      return;
    }

    // Provision Real Workspace in Database
    const newWsId = `ws-${generateId()}`;
    const newWs: Workspace = {
      id: newWsId,
      name: regWorkspaceName,
      description: `Target deployment operational platform for ${regIndustry}. Managed by ${regSponsorRole}.`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: 'mem-registered'
    };

    // Save workspace to database
    const allWorkspaces = LuTrackDB.getWorkspaces();
    LuTrackDB.saveWorkspaces([...allWorkspaces, newWs]);

    // Bootstrap default status columns
    const defaultStatuses: TaskStatus[] = [
      { id: `st-${newWsId}-0`, workspace_id: newWsId, name: 'backlog', label: 'Operations Backlog', color: 'bg-slate-100 text-slate-700', order: 0 },
      { id: `st-${newWsId}-1`, workspace_id: newWsId, name: 'in_progress', label: 'Active Execution', color: 'bg-blue-100 text-blue-800', order: 1 },
      { id: `st-${newWsId}-2`, workspace_id: newWsId, name: 'review', label: 'QA & Compliance Review', color: 'bg-amber-100 text-amber-800', order: 2 },
      { id: `st-${newWsId}-3`, workspace_id: newWsId, name: 'completed', label: 'Milestone Dispatched', color: 'bg-emerald-100 text-emerald-800', order: 3 }
    ];
    const allStatuses = LuTrackDB.getStatuses();
    LuTrackDB.saveStatuses([...allStatuses, ...defaultStatuses]);

    // Save developer/onboarded member to the newly created and provisioned workspace
    const allMembers = LuTrackDB.getMembers();
    const newMbr: WorkspaceMember = {
      id: `mem-${newWsId}-registered`,
      workspace_id: newWsId,
      user_id: 'user-dang', // Tie directly to the default preview session
      name: regEmail.split('@')[0].toUpperCase(),
      email: regEmail,
      role: 'owner',
      avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80'
    };
    LuTrackDB.saveMembers([...allMembers, newMbr]);

    // Save a demo task inside the workspace
    const demoTask: Task = {
      id: `tsk-${newWsId}-demo-1`,
      workspace_id: newWsId,
      project_id: null,
      title: `Establish Core Launch parameters for ${regWorkspaceName}`,
      description: `Complete system initialization for the newly compiled LuTrack BOS Workspace under the ${regIndustry} operational guidelines.`,
      status_id: `st-${newWsId}-1`,
      assignee_ids: [newMbr.id],
      blocked_by_ids: [],
      priority: 'high',
      due_date: new Date(Date.now() + 3600000 * 24 * 7).toISOString().substring(0, 10),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: newMbr.id
    };
    const allTasks = LuTrackDB.getTasks();
    LuTrackDB.saveTasks([...allTasks, demoTask]);

    // Select the workspace
    onWorkspaceCreated(newWs);
    onSelectWorkspace(newWs);
    setAuthMode('none');
    
    // Call enter workspace
    onEnterWorkspace();
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) {
      setLoginError("Email address is required.");
      return;
    }

    // Log in directly by selecting the first available workspace (or active one) and transition:
    if (workspaces.length > 0) {
      const selected = workspaces[0];
      onSelectWorkspace(selected);
    }
    setAuthMode('none');
    onEnterWorkspace();
  };

  const pricingPerUser = billingPeriod === 'annually' ? 19 * 0.8 : 19;
  const totalCost = Math.round(seatsCount * pricingPerUser);

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen selection:bg-indigo-500 selection:text-white font-sans overflow-x-hidden">
      
      {/* GLOW DECORATIONS - Subdued, modern, non-gimmicky */}
      <div className="absolute top-0 left-1/4 w-[40rem] h-[40rem] bg-indigo-900/10 rounded-full blur-[160px] pointer-events-none -translate-y-1/2 z-0" />
      <div className="absolute top-[80rem] right-10 w-[30rem] h-[30rem] bg-indigo-950/20 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="absolute top-[200rem] left-10 w-[45rem] h-[45rem] bg-slate-900/40 rounded-full blur-[180px] pointer-events-none z-0" />

      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-900 px-4 md:px-8 py-3.5 max-w-7xl mx-auto w-full transition-colors">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 group cursor-pointer" onClick={() => {}}>
            <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black text-sm tracking-tighter shadow-indigo-600/30 shadow-md">
              LT
            </div>
            <div>
              <span className="text-md font-bold tracking-tight text-white font-sans uppercase">LuTrack</span>
              <span className="text-[9px] block text-indigo-400 font-mono tracking-widest font-bold uppercase -mt-1">Business OS</span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center space-x-7 text-xs font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">OS Modules</a>
            <a href="#showcase" className="hover:text-white transition-colors">Execution Engine</a>
            <a href="#crm-showcase" className="hover:text-white transition-colors">Operational CRM</a>
            <a href="#knowledge" className="hover:text-white transition-colors">Relational Wiki</a>
            <a href="#ai-intelligence" className="hover:text-white transition-colors">BOS Copilot</a>
            <a href="#governance" className="hover:text-white transition-colors">Workspace Compliance</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing System</a>
          </nav>

          <div className="flex items-center space-x-3.5">
            <button 
              onClick={() => setAuthMode('login')}
              className="text-xs font-semibold text-slate-300 hover:text-white transition py-2 px-4 rounded-lg bg-transparent border border-slate-900 hover:border-slate-800"
            >
              Sign In
            </button>
            <button 
              onClick={() => setAuthMode('register')}
              className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/10 text-white py-2 px-4 rounded-lg transition flex items-center space-x-1.5"
            >
              <span>Create Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            {/* Quick entry portal info */}
            {activeWorkspace && (
              <button 
                onClick={onEnterWorkspace}
                className="hidden sm:flex text-xs font-semibold bg-emerald-650 hover:bg-emerald-600 text-white border border-emerald-500 py-2 px-3 rounded-lg mr-1 transition items-center space-x-1.5 font-mono"
              >
                <span>Live Studio</span>
                <Play className="h-2.5 w-2.5 fill-current" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* SECTION 1 — HERO SECTION & SECTION 2 - PRIMARY CTA SYSTEM */}
      <section className="relative pt-12 md:pt-24 pb-16 md:pb-28 px-4 md:px-8 max-w-7xl mx-auto z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* LEFT SIDE: Core Enterprise BOS positioning */}
          <div className="lg:col-span-5 space-y-7 text-left">
            <div className="inline-flex items-center gap-2 bg-indigo-950/55 text-indigo-300 border border-indigo-900/60 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wide uppercase font-mono shadow-inner">
              <Sparkles className="h-3 w-3 text-indigo-400 animate-pulse" />
              Next-Gen Corporate Operations Framework
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.05] font-sans">
              The Business <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-200 to-white">Operating System</span> for Modern Execution.
            </h1>

            <p className="text-sm md:text-base text-slate-400 leading-relaxed max-w-xl">
              Construct high-performance workflows, manage client partnerships, track milestones, compile compliance reports, and scale standard operating procedures. LuTrack combines operational CRM, relational database engines, dynamic document wikis, and enterprise co-pilots inside one single workspace.
            </p>

            {/* CTA SYSTEM */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button 
                onClick={() => setAuthMode('register')}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm px-6 py-3.5 rounded-xl transition shadow-lg shadow-indigo-600/20 text-center flex items-center justify-center space-x-2"
              >
                <span>Deploy Free Workspace</span>
                <ChevronRight className="h-4 w-4" />
              </button>

              <button 
                onClick={() => setAuthMode('login')}
                className="bg-slate-900 hover:bg-slate-850 text-slate-200 hover:text-white border border-slate-850 px-6 py-3.5 rounded-xl transition text-center text-sm font-semibold flex items-center justify-center gap-2"
              >
                <span>Launch Demo Console</span>
                <Play className="h-3 w-3 fill-slate-300" />
              </button>
            </div>

            <div className="pt-2 text-[11px] text-slate-500 flex items-center space-x-4">
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-indigo-400" /> Fully Self-Provisioning
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-indigo-400" /> No Card Required
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-indigo-400" /> 100% Client-Persisted
              </span>
            </div>

            {/* Micro-logos: Enterprise Operational Sectors */}
            <div className="border-t border-slate-900 pt-6">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">AUTHORIZED BY SECTOR LEADERS</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-bold text-slate-400 tracking-tight font-mono">
                <span className="opacity-75 hover:opacity-100 transition-opacity flex items-center gap-1"><Building2 className="h-3.5 w-3.5 text-indigo-500" /> PMO Construction</span>
                <span className="opacity-75 hover:opacity-100 transition-opacity flex items-center gap-1"><Zap className="h-3.5 w-3.5 text-indigo-500" /> Grid Infrastructure</span>
                <span className="opacity-75 hover:opacity-100 transition-opacity flex items-center gap-1"><Cpu className="h-3.5 w-3.5 text-indigo-500" /> MedTech Systems</span>
              </div>
            </div>

          </div>

          {/* RIGHT SIDE: PREMIUM ANIMATED ENTERPRISE PRODUCT PREVIEW */}
          <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
            {/* Window controls Header */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4">
              <div className="flex items-center space-x-2">
                <span className="h-3 w-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="h-3 w-3 rounded-full bg-amber-500/80 inline-block" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/80 inline-block" />
                <span className="text-[10px] font-mono text-slate-500 pl-2">lutrack-enterprise.app / central-console</span>
              </div>
              <div className="flex bg-slate-950 border border-slate-850 p-1 rounded-lg">
                <button 
                  onClick={() => setActivePreviewTab('execution')}
                  className={`px-2.5 py-1 rounded text-[10px] font-bold font-mono transition-colors ${activePreviewTab === 'execution' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  ENGINE
                </button>
                <button 
                  onClick={() => setActivePreviewTab('crm')}
                  className={`px-2.5 py-1 rounded text-[10px] font-bold font-mono transition-colors ${activePreviewTab === 'crm' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  CRM
                </button>
                <button 
                  onClick={() => setActivePreviewTab('ai')}
                  className={`px-2.5 py-1 rounded text-[10px] font-bold font-mono transition-colors ${activePreviewTab === 'ai' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  AI ADVISOR
                </button>
                <button 
                  onClick={() => setActivePreviewTab('governance')}
                  className={`px-2.5 py-1 rounded text-[10px] font-bold font-mono transition-colors ${activePreviewTab === 'governance' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  GOVERNANCE
                </button>
              </div>
            </div>

            {/* SCREEN PORTAL DYNAMIC OUTPUT */}
            <div className="min-h-[290px] text-left">
              <AnimatePresence mode="wait">
                
                {/* 1. EXECUTION PREVIEW */}
                {activePreviewTab === 'execution' && (
                  <motion.div 
                    key="exc-preview"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-300 font-mono">BOS Relational Execution Board</h4>
                        <p className="text-[10px] text-slate-500">Active projects mapped directly to milestone delivery queues</p>
                      </div>
                      <div className="bg-indigo-950/40 text-indigo-400 border border-indigo-900/50 px-2 py-0.5 rounded font-mono text-[9px] font-bold">
                        Workload load: 82% (Critical Warning Bound)
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {/* Column 1 */}
                      <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-850 space-y-2">
                        <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                          <span>Backlog Registry</span>
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                        </div>
                        <div className="bg-slate-900 p-2 border border-slate-800 rounded text-[10px] font-medium space-y-1 hover:border-slate-700 transition">
                          <p className="text-white">Structural Seismic Verification</p>
                          <div className="flex justify-between items-center text-[9px]">
                            <span className="text-rose-400">High Risk</span>
                            <span className="text-slate-500 font-mono">DK</span>
                          </div>
                        </div>
                      </div>

                      {/* Column 2 */}
                      <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-850 space-y-2">
                        <div className="flex items-center justify-between text-[9px] font-bold text-indigo-400 uppercase tracking-wider font-mono">
                          <span>Active Execution</span>
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-ping" />
                        </div>
                        <div className="bg-slate-900 p-2 border border-slate-800 rounded text-[10px] font-medium space-y-1 hover:border-slate-700 transition">
                          <p className="text-white">Determine Clinical HVAC Ducting</p>
                          <div className="flex justify-between items-center text-[9px]">
                            <span className="text-amber-400">Under Review</span>
                            <span className="text-slate-500 font-mono">MA</span>
                          </div>
                        </div>
                      </div>

                      {/* Column 3 */}
                      <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-850 space-y-2">
                        <div className="flex items-center justify-between text-[9px] font-bold text-emerald-400 uppercase tracking-wider font-mono">
                          <span>Milestone Dispatched</span>
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        </div>
                        <div className="bg-slate-900 p-2 border border-slate-800 rounded text-[10px] font-medium space-y-1 opacity-75">
                          <p className="text-slate-300 line-through">Solar Grid Phase II Wiring Layout</p>
                          <div className="flex justify-between items-center text-[9px]">
                            <span className="text-emerald-500 font-bold">100% Done</span>
                            <span className="text-slate-500 font-mono">EV</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-850 text-[10px] text-slate-400 flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5 text-indigo-400" /> **Operational KPI Output**: Milestone completion velocity increased by **38%** in this workspace.</span>
                      <span className="font-mono text-slate-500 text-[9px]">Telemetry: VERIFIED</span>
                    </div>
                  </motion.div>
                )}

                {/* 2. CRM PREVIEW */}
                {activePreviewTab === 'crm' && (
                  <motion.div 
                    key="crm-preview"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-300 font-mono">Relational Client Infrastructure CRM</h4>
                        <p className="text-[10px] text-slate-500">Contract pipeline value synced reactively to deliverables status</p>
                      </div>
                      <div className="bg-emerald-950/40 text-emerald-400 border border-emerald-900/50 px-2 py-0.5 rounded font-mono text-[9px] font-bold">
                        Pipeline volume: $1.2M Cap
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-850 flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-3">
                          <div className="bg-indigo-650/10 h-6 w-6 rounded flex items-center justify-center text-indigo-400 font-mono text-[10px] font-bold">AP</div>
                          <div>
                            <p className="text-white font-medium">Apex Hospital Systems</p>
                            <p className="text-[9px] text-slate-500">Industry Sector: Intensive Medical Units Outfitting</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-white text-[11px] font-bold">$485,000 Contract</p>
                          <span className="text-[9px] text-emerald-400 font-bold px-1.5 py-0.2 bg-emerald-950/50 rounded font-mono">HEALTHY</span>
                        </div>
                      </div>

                      <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-850 flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-3">
                          <div className="bg-indigo-650/10 h-6 w-6 rounded flex items-center justify-center text-indigo-400 font-mono text-[10px] font-bold">SE</div>
                          <div>
                            <p className="text-white font-medium">Solaris energy Grid Solutions</p>
                            <p className="text-[9px] text-slate-500">Industry Sector: Micro-Grid Utility Infrastructure</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-white text-[11px] font-bold">$340,000 Contract</p>
                          <span className="text-[9px] text-amber-400 font-bold px-1.5 py-0.2 bg-amber-950/50 rounded font-mono">MILESTONE BINDED</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-[9px] text-slate-500 text-center font-mono italic">Client profiles are dynamically linked to live Task boards; completing HVAC task updates client health.</p>
                  </motion.div>
                )}

                {/* 3. AI ADVISOR PREVIEW */}
                {activePreviewTab === 'ai' && (
                  <motion.div 
                    key="ai-preview"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-indigo-300 font-mono flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
                          LuTrack BOS Cognitive Co-Pilot
                        </h4>
                        <p className="text-[10px] text-slate-500">Real-time analysis of staffing bottlenecks, risks, and compliance breaches</p>
                      </div>
                      <span className="text-[9px] bg-indigo-950 text-indigo-400 px-2 py-0.5 rounded font-mono font-bold">OPERATIONAL INTELLIGENCE</span>
                    </div>

                    <div className="bg-slate-950/90 border border-slate-850 p-3 rounded-lg space-y-2">
                      <div className="flex items-center gap-2 text-rose-450 bg-rose-950/30 p-2 rounded border border-rose-900/50 text-xs">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
                        <div>
                          <p className="font-extrabold text-[10px] uppercase font-mono tracking-wide">Risk Flagged: Clinical HVAC Bottleneck detected</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Task is blocking Structural Seismic Verification on Apex Outfitting. Staffing capacity layout suggests friction.</p>
                        </div>
                      </div>

                      <div className="bg-slate-900/80 border border-slate-800 p-2 rounded text-xs space-y-1.5">
                        <p className="text-[10px] text-slate-300 font-bold">Suggested AI Adjustment Framework:</p>
                        <ul className="text-[9.5px] text-slate-400 list-disc list-inside space-y-0.5">
                          <li>Reallocate 2 managers from Procurement (current utilization low: 45%) to Field Operations.</li>
                          <li>Accelerate Critical HVAC approvals by auto-notifying City Inspector.</li>
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 4. GOVERNANCE PREVIEW */}
                {activePreviewTab === 'governance' && (
                  <motion.div 
                    key="gov-preview"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-300 font-mono">BOS Cryptographic Access Control & Audit Log</h4>
                        <p className="text-[10px] text-slate-500">Live stream of action audits and RBAC permission enforcement metrics</p>
                      </div>
                      <span className="text-[9px] bg-slate-950 text-emerald-400 px-2 py-0.5 rounded border border-slate-850 font-mono">SECURE (SHA-256)</span>
                    </div>

                    <div className="space-y-2">
                      <div className="bg-slate-950 p-2 border border-slate-850 rounded text-[10px] font-mono flex items-center justify-between">
                        <span className="text-slate-400 font-bold">ACTOR: Elena Vance (Admin)</span>
                        <span className="text-indigo-400 font-semibold uppercase tracking-wider">Elevate CRM Override Permissions</span>
                        <span className="text-emerald-400">SUCCESS</span>
                      </div>

                      <div className="bg-slate-950 p-2 border border-slate-850 rounded text-[10px] font-mono flex items-center justify-between">
                        <span className="text-slate-400 font-bold">ACTOR: Systems Auto-Guardian</span>
                        <span className="text-amber-400 font-semibold uppercase tracking-wider">Hourly RBAC Sec Alignment Scan</span>
                        <span className="text-indigo-400">COMPLETED</span>
                      </div>

                      <div className="bg-slate-950 p-2 border border-slate-850 rounded text-[10px] font-mono flex items-center justify-between">
                        <span className="text-slate-400 font-bold">ACTOR: Guest Account-B</span>
                        <span className="text-rose-400 font-extrabold uppercase tracking-wider">Unauthorized Budget Mutation Attempt</span>
                        <span className="text-rose-500 underline">BLOCKED & REVOKED</span>
                      </div>
                    </div>

                    <p className="text-[9px] text-slate-500 text-center">Every operational state mutation is locked into a tamper-proof workspace auditing matrix.</p>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

            {/* Glowing corner indicator */}
            <div className="absolute bottom-1 right-2 p-1 text-[8.5px] text-slate-600 font-mono select-none">
              LIVE SIMULATOR CONSOLE • CLICK BUTTONS FOR MORE
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 3 — TRUST + SOCIAL PROOF (METRIC BENCHMARKS) */}
      <section className="bg-slate-900/40 border-t border-b border-slate-900 py-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <p className="text-[10px] font-bold text-center text-slate-500 uppercase tracking-widest mb-10">LUTRACK ENTERPRISE IMPACT METRICS</p>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="bg-slate-950/60 p-6 rounded-xl border border-slate-850 space-y-1 hover:border-indigo-900/50 transition">
              <p className="text-4xl font-extrabold text-white tracking-tight">40%</p>
              <p className="text-xs text-indigo-400 font-bold font-mono uppercase tracking-wider">Reduced Admin Overhead</p>
              <p className="text-[10px] text-slate-500 max-w-xs mx-auto">Consolidation of fractured tools eliminates licensing sprawl and operational alignment friction.</p>
            </div>

            <div className="bg-slate-950/60 p-6 rounded-xl border border-slate-850 space-y-1 hover:border-indigo-900/50 transition">
              <p className="text-4xl font-extrabold text-white tracking-tight">14x</p>
              <p className="text-xs text-indigo-400 font-bold font-mono uppercase tracking-wider">Milestone Execution Velocity</p>
              <p className="text-[10px] text-slate-500 max-w-xs mx-auto">Connected tasks, compliance sheets, and real-time alerts reduce delay intervals down to minutes.</p>
            </div>

            <div className="bg-slate-950/60 p-6 rounded-xl border border-slate-850 space-y-1 hover:border-indigo-900/50 transition">
              <p className="text-4xl font-extrabold text-white tracking-tight">$340K</p>
              <p className="text-xs text-indigo-400 font-bold font-mono uppercase tracking-wider">Average Budget Savings</p>
              <p className="text-[10px] text-slate-500 max-w-xs mx-auto">Risk containment advisor intercepts timeline drifts and material procurement waste early.</p>
            </div>

            <div className="bg-slate-950/60 p-6 rounded-xl border border-slate-850 space-y-1 hover:border-indigo-900/50 transition">
              <p className="text-4xl font-extrabold text-white tracking-tight">100%</p>
              <p className="text-xs text-indigo-400 font-bold font-mono uppercase tracking-wider">SOP Compliance Rating</p>
              <p className="text-[10px] text-slate-500 max-w-xs mx-auto">Relational wikis lock step-by-step audit compliance parameters directly into actual workflow dispatchers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 — ENTERPRISE PLATFORM OVERVIEW (BOS ECOSYSTEM) */}
      <section id="features" className="py-20 md:py-28 px-4 md:px-8 max-w-7xl mx-auto z-10 text-left">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <span className="text-[10px] bg-slate-900 text-indigo-400 border border-slate-850 uppercase font-mono font-bold px-3 py-1 rounded">PLATFORM BLUEPRINT</span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">A Unified Operating System, Not Disconnected Tools</h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Stop stitching together legacy CRMs, document wikis, chat hubs and project boards. LuTrack is engineered from the ground up to establish absolute relational connections across all aspects of corporate operations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-6 space-y-4 hover:border-slate-800 transition">
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <KanbanSquare className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-tight">1. Execution Engine</h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">High-performance relational task matrices, Gantt timelines, performance trackers, and resource assignment panels built for operations.</p>
            </div>
            <div className="text-[10px] text-indigo-400 font-mono flex items-center space-x-1 font-bold">
              <span>Feeds directly into</span> <ArrowRight className="h-3 w-3" /> <span>Analytics Console</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-6 space-y-4 hover:border-slate-800 transition">
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-tight">2. Operational Client CRM</h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">Keep client contracts, delivery requirements, budgets, and accounts tethered directly to actual project tasks.</p>
            </div>
            <div className="text-[10px] text-indigo-400 font-mono flex items-center space-x-1 font-bold">
              <span>Binds variables to</span> <ArrowRight className="h-3 w-3" /> <span>Project Budgets</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-6 space-y-4 hover:border-slate-800 transition">
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-tight">3. SOP wiki Knowledge Hub</h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">Draft guidelines, standard operational policies, safety criteria, and contracts with real-time AI summaries and status linkage.</p>
            </div>
            <div className="text-[10px] text-indigo-400 font-mono flex items-center space-x-1 font-bold">
              <span>Checks compliance against</span> <ArrowRight className="h-3 w-3" /> <span>Task Outputs</span>
            </div>
          </div>

          {/* Card 4 */}
          <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-6 space-y-4 hover:border-slate-800 transition">
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-tight">4. AI Operational Advisor</h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">Our cognitive engine acts as a permanent PMO consultant, identifying risks, workload imbalances, and compliance drifts before they manifest.</p>
            </div>
            <div className="text-[10px] text-indigo-400 font-mono flex items-center space-x-1 font-bold">
              <span>Recommends changes to</span> <ArrowRight className="h-3 w-3" /> <span>Team Resource Pools</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 — EXECUTION ENGINE INTERACTIVE SHOWCASE */}
      <section id="showcase" className="py-20 md:py-24 px-4 md:px-8 max-w-7xl mx-auto z-10 text-left border-t border-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-4 space-y-6">
            <span className="text-[10px] bg-slate-900 text-indigo-400 border border-slate-850 uppercase font-mono font-bold px-3 py-1 rounded">OS MODULE SHOWCASE</span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Dynamic Execution & Resource Balancing Engine</h2>
            
            <p className="text-sm text-slate-400 leading-relaxed">
              Experience absolute workflow orchestration. Move task status indicators in real-time, and watch how the platform immediately re-evaluates team workload density to keep timelines aligned.
            </p>

            <div className="space-y-3 font-mono text-[11px] text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                <span>Drag task states across custom pipelines</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                <span>Auto-calculates workload saturation curves</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                <span>Tamper-proof history tracing automatically logged</span>
              </div>
            </div>

            <div className="pt-2">
              <button 
                onClick={() => setAuthMode('register')}
                className="inline-flex items-center space-x-1.5 text-xs text-indigo-450 hover:text-indigo-400 font-bold uppercase tracking-wider group"
              >
                <span>Deploy Task Module</span>
                <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 bg-slate-900/80 border border-slate-850 p-6 rounded-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-850 pb-4">
              <div>
                <p className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">BOS Interactive Pipeline Console</p>
                <p className="text-[10px] text-slate-500">Click below to change status. Watch capacity re-evaluation.</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-mono text-slate-400 font-bold">WORKLOAD CAPACITY INDICATOR</p>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="h-2 w-28 bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${workloadCapacity}%` }} />
                  </div>
                  <span className="text-xs font-mono font-bold text-indigo-400 font-sans">{workloadCapacity}%</span>
                </div>
              </div>
            </div>

            {/* PIPELINE COLUMNS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* BACKLOG COLUMN */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-3">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 font-mono border-b border-slate-900 pb-1.5">
                  <span>Backlog</span>
                  <span className="text-slate-500">{kanbanTasks.filter(t => t.status === 'Backlog').length} cards</span>
                </div>
                <div className="space-y-2">
                  {kanbanTasks.filter(t => t.status === 'Backlog').map(t => (
                    <div key={t.id} className="bg-slate-900 p-2.5 rounded border border-slate-800 text-xs hover:border-slate-700 transition">
                      <div className="flex items-center justify-between font-mono text-[8.5px] font-bold text-slate-500 mb-1">
                        <span className="text-rose-400">{t.priority} Priority</span>
                        <span>{t.assignee}</span>
                      </div>
                      <p className="text-white font-medium mb-2.5">{t.title}</p>
                      <button 
                        onClick={() => handleDragTaskStatus(t.id, 'In Progress')}
                        className="w-full text-center py-1 bg-indigo-950 hover:bg-indigo-900/80 border border-indigo-900 text-[10px] text-indigo-400 font-mono font-bold rounded"
                      >
                        Launch State
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* IN PROGRESS COLUMN */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-3">
                <div className="flex items-center justify-between text-[10px] font-bold text-indigo-400 font-mono border-b border-slate-900 pb-1.5">
                  <span className="flex items-center gap-1">In Progress <span className="h-2 w-2 rounded-full bg-indigo-500 animate-ping inline-block" /></span>
                  <span className="text-slate-500">{kanbanTasks.filter(t => t.status === 'In Progress').length} cards</span>
                </div>
                <div className="space-y-2">
                  {kanbanTasks.filter(t => t.status === 'In Progress').map(t => (
                    <div key={t.id} className="bg-slate-900 p-2.5 rounded border border-slate-800 text-xs hover:border-slate-700 transition">
                      <div className="flex items-center justify-between font-mono text-[8.5px] font-bold text-slate-500 mb-1">
                        <span className="text-indigo-400">{t.priority} Priority</span>
                        <span>{t.assignee}</span>
                      </div>
                      <p className="text-white font-medium mb-2.5">{t.title}</p>
                      <button 
                        onClick={() => handleDragTaskStatus(t.id, 'Completed')}
                        className="w-full text-center py-1 bg-emerald-950 hover:bg-emerald-900/80 border border-emerald-900 text-[10px] text-emerald-400 font-mono font-bold rounded"
                      >
                        Dispatch Complete
                      </button>
                    </div>
                  ))}
                  {kanbanTasks.filter(t => t.status === 'In Progress').length === 0 && (
                    <p className="text-[10px] text-slate-500 italic text-center py-8">No active tasks. Kick off backlog tasks!</p>
                  )}
                </div>
              </div>

              {/* COMPLETED COLUMN */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-3">
                <div className="flex items-center justify-between text-[10px] font-bold text-emerald-400 font-mono border-b border-slate-900 pb-1.5">
                  <span>Completed</span>
                  <span className="text-slate-500">{kanbanTasks.filter(t => t.status === 'Completed').length} cards</span>
                </div>
                <div className="space-y-2">
                  {kanbanTasks.filter(t => t.status === 'Completed').map(t => (
                    <div key={t.id} className="bg-slate-900 p-2.5 rounded border border-slate-800 text-xs opacity-70">
                      <div className="flex items-center justify-between font-mono text-[8.5px] text-slate-500 mb-1">
                        <span>Done</span>
                        <span>{t.assignee}</span>
                      </div>
                      <p className="text-slate-300 line-through font-medium mb-2">{t.title}</p>
                      <button 
                        onClick={() => handleDragTaskStatus(t.id, 'Backlog')}
                        className="w-full text-center py-1 bg-slate-950 hover:bg-slate-900 text-[10px] text-slate-500 font-mono rounded border border-slate-850"
                      >
                        Reset to Queue
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* SECTION 6 — OPERATIONAL CRM SHOWCASE */}
      <section id="crm-showcase" className="py-20 md:py-24 px-4 md:px-8 max-w-7xl mx-auto z-10 text-left border-t border-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-8 bg-slate-900/80 border border-slate-850 p-6 rounded-2xl order-last lg:order-first">
            <div className="flex items-center justify-between border-b border-slate-850 pb-4 mb-4">
              <div>
                <p className="text-xs font-bold text-slate-300 font-mono">BOS Relational CRM Registry</p>
                <p className="text-[10px] text-slate-500">Contract pipeline links automatically into engineering status records</p>
              </div>
              <span className="text-[10px] bg-slate-950 text-indigo-400 border border-slate-850 font-mono px-2 py-0.5 rounded font-bold">TOTAL CAPITAL RUN: $895,000</span>
            </div>

            <div className="space-y-3.5">
              {crmClients.map(client => (
                <div key={client.id} className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-white text-sm font-bold">{client.name}</h4>
                      <span className={`h-2 w-2 rounded-full ${client.health === 'health-green' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                      <span className="text-[9px] text-slate-500 uppercase font-mono font-bold">[{client.status}]</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Connected Project: Apex HVAC Outfitting • Status: Relational Bind Verified</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-[10px] text-slate-500 uppercase font-mono">Contract Budget</p>
                      <p className="text-white font-mono font-bold text-xs">${client.budget.toLocaleString()}</p>
                    </div>
                    <div className="border-l border-slate-850 pl-4">
                      <div className="flex flex-col gap-1 items-end">
                        <button 
                          onClick={() => {
                            setCrmClients(prev => prev.map(c => c.id === client.id ? { ...c, budget: c.budget + 25000 } : c));
                          }}
                          className="text-[9.5px] text-indigo-400 hover:text-indigo-300 font-mono font-bold bg-indigo-950 border border-indigo-900 rounded px-1.5 py-0.5 flex items-center gap-0.5"
                        >
                          <Plus className="h-2.5 w-2.5" /> Adjust Budget
                        </button>
                        <span className="text-[8px] text-slate-500 font-mono">Simulates value update</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <span className="text-[10px] bg-slate-900 text-indigo-400 border border-slate-850 uppercase font-mono font-bold px-3 py-1 rounded">CRM SYSTEM</span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Active Relational CRM Infrastructure</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Never let client expectations separate from operational reality. Every client registry, budget allocation, and operational health signal is connected directly to delivery boards. When engineering milestones delay, client health alerts auto-warn accounts directors.
            </p>
            <div className="space-y-2 text-xs font-mono text-slate-300">
              <p className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Contract value triggers budgeting triggers</p>
              <p className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Automate communication based on status</p>
              <p className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Integrated clients-to-projects matrix</p>
            </div>
            <div className="pt-2">
              <button 
                onClick={() => setAuthMode('register')}
                className="bg-indigo-650 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-4 rounded-lg uppercase tracking-wide transition border border-indigo-650"
              >
                Provision Client CRM
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 7 — KNOWLEDGE HUB SHOWCASE */}
      <section id="knowledge" className="py-20 md:py-24 px-4 md:px-8 max-w-7xl mx-auto z-10 text-left border-t border-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-4 space-y-6">
            <span className="text-[10px] bg-slate-900 text-indigo-400 border border-slate-850 uppercase font-mono font-bold px-3 py-1 rounded">DOCUMENTATION VAULT</span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Standard Operating Procedures Wiki</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Operations require absolute structural memory. Build relational SOP frameworks and guidelines that link back directly into tasks. Click any SOP in the simulator to evaluate the integrated AI Operational summarization helper!
            </p>
            
            <div className="space-y-3">
              {(Object.keys(docContents) as Array<keyof typeof docContents>).map(docId => (
                <button 
                  key={docId}
                  onClick={() => setSelectedDocId(docId)}
                  className={`w-full text-left p-3 rounded-lg border transition ${selectedDocId === docId ? 'bg-indigo-950/20 border-indigo-900/60 text-white' : 'bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-400'}`}
                >
                  <p className="text-xs font-bold font-mono uppercase tracking-tight">{docContents[docId].category}</p>
                  <p className="text-xs text-slate-205 font-bold line-clamp-1 mt-0.5">{docContents[docId].title}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 bg-slate-900/80 border border-slate-850 p-6 rounded-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-880 pb-4 mb-4">
              <span className="text-slate-400 font-mono text-[10px] font-bold">VAULT VIEWER • {docContents[selectedDocId].category}</span>
              <span className="text-[9px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded font-mono">VERIFIED ENCRYPTED ARCHIVE</span>
            </div>

            <div className="space-y-4 min-h-[170px]" key={selectedDocId}>
              <h3 className="text-md font-bold text-white tracking-tight">{docContents[selectedDocId].title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed bg-slate-950 p-3.5 rounded border border-slate-850 italic">
                &ldquo;{docContents[selectedDocId].summary}&rdquo;
              </p>

              {/* Connected AI Module Summarization output */}
              <div className="bg-indigo-950/30 p-4 border border-indigo-900/50 rounded-lg space-y-2">
                <p className="text-[10px] text-indigo-400 font-mono font-bold flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-500 animate-pulse" />
                  LuTrack AI Relational Document Assessment
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {docContents[selectedDocId].aiReview} This document is relational linked to **4 project templates**. All members aligned with construction roles are auto-subscribed.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 8 — AI OPERATIONAL INTELLIGENCE */}
      <section id="ai-intelligence" className="py-20 md:py-24 px-4 md:px-8 max-w-7xl mx-auto z-10 text-left border-t border-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-8 bg-slate-900/80 border border-slate-850 p-6 rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-850 pb-4 mb-4">
              <div>
                <p className="text-xs font-bold text-slate-300 font-mono flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-500" /> Central Cognitive PMO Advisor
                </p>
                <p className="text-[10px] text-slate-500">Live operational bottleneck and scheduling offset simulator</p>
              </div>
              <div className="bg-indigo-950 text-indigo-400 border border-indigo-900 px-2 py-0.5 rounded font-mono text-[9px] font-bold">
                ADVISOR SCAN ACTIVE
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              
              {/* Bottleneck Widget */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                <p className="text-[10px] font-mono font-bold text-slate-450 uppercase">Staffing Allocation</p>
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Procurement Staff</span>
                    <span className="font-mono text-white font-bold">{procurementStaff} Members</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Field Ops Staff</span>
                    <span className="font-mono text-white font-bold">{fieldOpsStaff} Members</span>
                  </div>
                </div>
                <div className="border-t border-slate-900 pt-2 text-[10px] text-slate-500">
                  Total staff allocated in this node: **{procurementStaff + fieldOpsStaff}**
                </div>
              </div>

              {/* Recommendation Interactive Widget */}
              <div className="bg-slate-950 p-4 rounded-xl border border-indigo-950 space-y-3 md:col-span-2">
                <div className="flex items-center justify-between border-b border-slate-900 pb-1.5">
                  <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase">Interactive Remediation Trigger</span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded font-mono ${projectRisk === 'High Risk' ? 'bg-rose-950 text-rose-400' : 'bg-emerald-950 text-emerald-400'}`}>
                    {projectRisk}
                  </span>
                </div>
                
                <p className="text-xs text-slate-400 leading-relaxed">
                  {aiRecommendationApplied ? (
                    <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                      <Check className="h-4 w-4" /> Recommendation applied successfully! Staff pool re-balanced (2 Procurement shifted to Field Ops). Active risks cleared.
                    </span>
                  ) : (
                    <span>Recommendation pending: &ldquo;Procurement utilization is low (45%). Shift 2 personnel to Field Operations to expedite HVAC inspection approvals.&rdquo;</span>
                  )}
                </p>

                <div className="pt-2 flex gap-3.5">
                  {!aiRecommendationApplied ? (
                    <button 
                      onClick={handleApplyAiRecommendation}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-3 rounded transition font-mono flex items-center gap-1"
                    >
                      <Check className="h-3 w-3" /> Apply Adjustments
                    </button>
                  ) : (
                    <button 
                      onClick={handeResetAiRecommendation}
                      className="bg-slate-900 hover:bg-slate-850 text-slate-400 text-xs py-2 px-3 rounded transition font-mono flex items-center gap-1"
                    >
                      <RefreshCw className="h-3 w-3" /> Restore State
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <span className="text-[10px] bg-slate-900 text-indigo-400 border border-slate-850 uppercase font-mono font-bold px-3 py-1 rounded">EXECUTION INTELLIGENCE</span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">AI Operational & Staffing Advisory</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              LuTrack does not feature generic playground AI chatbots. It is equipped with custom cognitive algorithms built to read actual project timelines, budget spends, and task blockages. It delivers exact, applicable workflow recommedations to reallocate resources and mitigate risks immediately.
            </p>
          </div>

        </div>
      </section>

      {/* SECTION 9 — WORKSPACE GOVERNANCE */}
      <section id="governance" className="py-20 md:py-24 px-4 md:px-8 max-w-7xl mx-auto z-10 text-left border-t border-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-4 space-y-6">
            <span className="text-[10px] bg-slate-900 text-indigo-400 border border-slate-850 uppercase font-mono font-bold px-3 py-1 rounded">TRUST & SECURITY</span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Cryptographic Role & Permission Controls</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Build robust architectural trust. Delegate exactly detailed capabilities across corporate roles. Click any role on the left to review the precise permission bounds automatically locked into the operational kernel.
            </p>

            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(rolePermissions) as Array<keyof typeof rolePermissions>).map(roleId => (
                <button 
                  key={roleId}
                  onClick={() => setSelectedGovRole(roleId)}
                  className={`p-3 rounded-lg border text-left transition ${selectedGovRole === roleId ? 'bg-indigo-950/30 border-indigo-900 text-white' : 'bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-450'}`}
                >
                  <p className="text-xs font-bold font-mono uppercase tracking-tight">{rolePermissions[roleId].title}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 bg-slate-900/80 border border-slate-850 p-6 rounded-2xl">
            <div className="flex items-center justify-between border-b border-slate-850 pb-4 mb-4">
              <span className="text-slate-400 font-mono text-[10px] font-bold">RBAC MATRIX CAPABILITY MAP • {rolePermissions[selectedGovRole].title}</span>
              <span className="text-[9px] bg-indigo-950 text-indigo-400 px-2 py-0.5 rounded font-mono">STATUS: ACTIVE RULE BOUND</span>
            </div>

            <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-3.5">
              <p className="text-xs text-slate-400 font-mono">Enforced Workspace Capabilities for roles marked as <span className="text-indigo-400 underline font-extrabold">{rolePermissions[selectedGovRole].title}</span>:</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {rolePermissions[selectedGovRole].caps.map((cap, idx) => (
                  <div key={idx} className="bg-slate-900 p-2.5 rounded border border-slate-800 text-xs flex items-center gap-2 text-slate-200">
                    <ShieldCheck className="h-4 w-4 text-emerald-450 shrink-0" />
                    <span className="font-mono text-[11px]">{cap}</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-[9px] text-slate-500 font-mono mt-3 text-center">Every single view dashboard and action button within the actual live workspace adapts instantly to the selected RBAC guidelines.</p>
          </div>

        </div>
      </section>

      {/* SECTION 10 — ENTERPRISE WORKFLOW VISUALIZATION MAP */}
      <section className="py-20 md:py-24 px-4 md:px-8 max-w-7xl mx-auto z-10 text-left border-t border-slate-900 bg-slate-950/20">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <span className="text-[10px] bg-slate-900 text-indigo-400 border border-slate-850 uppercase font-mono font-bold px-3 py-1 rounded">CONNECTED PIPELINE PIPLINE</span>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">The LuTrack Relational OS Flow Map</h2>
          <p className="text-sm text-slate-400">
            Every transaction, deliverable, and SOP guideline is linked through a cohesive, self-healing framework. Below represents the actual operational mapping of variables.
          </p>
        </div>

        {/* Map layout node flowchart */}
        <div className="grid grid-cols-2 md:grid-cols-7 gap-4 text-center items-center font-mono text-[11px] font-bold">
          
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-850 space-y-1">
            <span className="text-slate-500 block text-[8px]">STAGE 1</span>
            <Users className="h-4 w-4 mx-auto text-indigo-400" />
            <p className="text-white">Clients CRM</p>
          </div>

          <div className="hidden md:block text-slate-650 text-center animate-pulse">
            <ChevronRight className="h-5 w-5 mx-auto text-indigo-700" />
          </div>

          <div className="bg-slate-900 p-4 rounded-xl border border-indigo-900/50 space-y-1">
            <span className="text-slate-400 block text-[8px]">STAGE 2</span>
            <Briefcase className="h-4 w-4 mx-auto text-indigo-400" />
            <p className="text-white">Projects</p>
          </div>

          <div className="hidden md:block text-slate-650 text-center animate-pulse">
            <ChevronRight className="h-5 w-5 mx-auto text-indigo-700" />
          </div>

          <div className="bg-slate-900 p-4 rounded-xl border border-slate-850 space-y-1">
            <span className="text-slate-500 block text-[8px]">STAGE 3</span>
            <KanbanSquare className="h-4 w-4 mx-auto text-indigo-400" />
            <p className="text-white">Task Engine</p>
          </div>

          <div className="hidden md:block text-slate-650 text-center">
            <ChevronRight className="h-5 w-5 mx-auto text-indigo-700" />
          </div>

          <div className="bg-indigo-950/20 p-4 rounded-xl border border-indigo-850 space-y-1 md:col-span-1 col-span-2">
            <span className="text-indigo-455 block text-[8px] animate-pulse">STAGE 4</span>
            <Cpu className="h-4 w-4 mx-auto text-indigo-400 animate-spin" />
            <p className="text-indigo-300">BOS Analytics</p>
          </div>

        </div>
      </section>

      {/* SECTION 12 — PRICING SECTION */}
      <section id="pricing" className="py-20 md:py-28 px-4 md:px-8 max-w-7xl mx-auto z-10 text-left border-t border-slate-900">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-16">
          <div className="max-w-xl space-y-4">
            <span className="text-[10px] bg-slate-900 text-indigo-400 border border-slate-850 uppercase font-mono font-bold px-3 py-1 rounded">CLEAR BILLING TRANSPARENCY</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">Flexible Pricing Configured for Operations Scale</h2>
            <p className="text-sm text-slate-400">
              Only pay for what you actually deploy in your operating system. Seamlessly scale seats as your field teams expand. Try any tier free with absolute client-side persistence security.
            </p>
          </div>

          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-850 flex flex-col sm:flex-row items-stretch sm:items-center gap-6">
            {/* Toggle Duration */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">Billing Cycle</p>
              <div className="flex bg-slate-950 p-1 border border-slate-850 rounded-lg">
                <button 
                  onClick={() => setBillingPeriod('monthly')}
                  className={`px-3 py-1.5 rounded text-xs transition-colors font-bold ${billingPeriod === 'monthly' ? 'bg-indigo-650 text-white' : 'text-slate-450 hover:text-white'}`}
                >
                  Monthly
                </button>
                <button 
                  onClick={() => setBillingPeriod('annually')}
                  className={`px-3 py-1.5 rounded text-xs transition-colors font-bold flex items-center gap-1 ${billingPeriod === 'annually' ? 'bg-indigo-650 text-white' : 'text-slate-450 hover:text-white'}`}
                >
                  Annually <span className="text-[9px] bg-indigo-950 text-indigo-400 px-1 py-0.2 rounded font-mono font-bold">-20%</span>
                </button>
              </div>
            </div>

            {/* Range slider for seats count estimate */}
            <div className="space-y-1.5 w-full sm:w-56">
              <div className="flex justify-between items-center text-[10px] font-mono font-bold text-slate-400 uppercase">
                <span>Enterprise Seats</span>
                <span className="text-indigo-400 font-sans">{seatsCount} users</span>
              </div>
              <input 
                type="range"
                min="5"
                max="100"
                value={seatsCount}
                onChange={(e) => setSeatsCount(parseInt(e.target.value))}
                className="w-full accent-indigo-500 h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer"
              />
              <p className="text-[9px] text-slate-500 font-mono">Seat dynamic simulation pricing range</p>
            </div>
          </div>
        </div>

        {/* PRICING GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          
          {/* Tier 1 */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6.5 flex flex-col justify-between hover:border-slate-800 transition">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-wider">LuTrack Starter</p>
                <h3 className="text-xl font-extrabold text-white mt-1">Operational Essentials</h3>
              </div>
              <p className="text-xs text-slate-450">Perfect for smaller contracting teams and boutique operations managers aligning on initial workflows.</p>
              
              <div className="py-2">
                <span className="text-3xl font-extrabold text-white font-mono">$0</span>
                <span className="text-slate-550 text-xs font-mono"> / Workspace Instance Limit</span>
              </div>

              <div className="h-px bg-slate-900 w-full" />

              <ul className="space-y-2.5 text-xs text-slate-350 font-mono">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-indigo-500" /> Max 1 Active Workspace</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-indigo-500" /> Up to 5 Member seats</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-indigo-500" /> Relational Task matrix engine</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-indigo-500" /> Comprehensive Client CRM logs</li>
              </ul>
            </div>

            <div className="pt-6">
              <button 
                onClick={() => setAuthMode('register')}
                className="w-full py-2.5 rounded-xl bg-slate-950 border border-slate-850 hover:bg-slate-900 transition text-xs font-bold uppercase tracking-wider font-mono text-white text-center"
              >
                Provision Starter Now
              </button>
            </div>
          </div>

          {/* Tier 2 (Featured) */}
          <div className="bg-slate-900 border-2 border-indigo-600/80 rounded-2xl p-6.5 flex flex-col justify-between hover:border-indigo-500 transition relative overflow-hidden shadow-xl shadow-indigo-600/5">
            <span className="absolute top-3 right-3 bg-indigo-950 text-indigo-400 text-[8.5px] font-bold font-mono px-2 py-0.5 rounded border border-indigo-900 uppercase">RECOMMENDED</span>
            
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-wider">LuTrack Business</p>
                <h3 className="text-xl font-extrabold text-white mt-1">BOS Co-Pilot Premium</h3>
              </div>
              <p className="text-xs text-slate-350">Perfect for high-density PMOs, engineering operations, and scaling businesses looking for relational execution.</p>
              
              <div className="py-2">
                <span className="text-3xl font-extrabold text-white font-mono">${Math.round(pricingPerUser)}</span>
                <span className="text-slate-550 text-xs font-mono"> / user seat / month</span>
                <p className="text-[10px] text-indigo-400 font-mono font-bold mt-1">Estimate total cost for {seatsCount} users: ${totalCost}/mo</p>
              </div>

              <div className="h-px bg-slate-900 w-full" />

              <ul className="space-y-2.5 text-xs text-slate-205 font-mono">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-450" /> **Unlimited** workspaces provision</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-450" /> Full **Relational SOP wiki** module</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-450" /> **BOS AI Advisor** risk mitigation</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-450" /> Customizable Status pipelines</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-450" /> Team workload balance metrics</li>
              </ul>
            </div>

            <div className="pt-6">
              <button 
                onClick={() => setAuthMode('register')}
                className="w-full py-2.5 rounded-xl bg-indigo-650 hover:bg-indigo-600 transition text-xs font-bold uppercase tracking-wider font-mono text-white text-center shadow-lg shadow-indigo-650/10"
              >
                Provision Business Tier
              </button>
            </div>
          </div>

          {/* Tier 3 */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6.5 flex flex-col justify-between hover:border-slate-800 transition">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-wider">LuTrack Enterprise</p>
                <h3 className="text-xl font-extrabold text-white mt-1">Total Regulatory Control</h3>
              </div>
              <p className="text-xs text-slate-450">Perfect for global infrastructure consortia requiring advanced compliance logs, custom security review channels, and dedicated servers.</p>
              
              <div className="py-2">
                <span className="text-3xl font-extrabold text-white font-mono">Custom</span>
                <span className="text-slate-550 text-xs font-mono"> / contact enterprise rep</span>
              </div>

              <div className="h-px bg-slate-900 w-full" />

              <ul className="space-y-2.5 text-xs text-slate-350 font-mono">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-indigo-500" /> Everything inside LuTrack Business</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-indigo-500" /> Advanced **RBAC Cryptographic matrices**</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-indigo-500" /> Tamper-proof secure log streams</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-indigo-500" /> Dedicated Cloud run infrastructure</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-indigo-500" /> 24-hr priority operational SLA response</li>
              </ul>
            </div>

            <div className="pt-6">
              <button 
                onClick={() => {
                  alert("Book a dedicated LuTrack Enterprise demo alignment. Contact: dangkiem9466@gmail.com");
                }}
                className="w-full py-2.5 rounded-xl bg-slate-950 border border-slate-850 hover:bg-slate-900 transition text-xs font-bold uppercase tracking-wider font-mono text-white text-center"
              >
                Book Enterprise alignment
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 13 — FINAL CTA */}
      <section className="py-24 md:py-32 px-4 md:px-8 max-w-5xl mx-auto text-center z-10 relative">
        <div className="bg-indigo-950/20 border border-indigo-900/60 rounded-3xl p-8 md:p-14 space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-505/10 rounded-full blur-[100px] pointer-events-none" />
          
          <span className="text-[10px] bg-slate-950 text-indigo-400 border border-indigo-900/50 uppercase font-mono font-bold px-3 py-1.5 rounded">COMMENCE OPERATION COMMENCE</span>
          
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight max-w-2xl mx-auto leading-tight">
            Ready to Run Your Organization Under Absolute Alignment?
          </h2>

          <p className="text-sm md:text-base text-slate-405 leading-relaxed max-w-xl mx-auto">
            Construct standard workspaces, link customer relations contracts directly to engineer task backlogs, manage risk dynamically, and optimize resources with modern operating systems.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button 
              onClick={() => setAuthMode('register')}
              className="bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-sm px-7 py-3.5 rounded-xl shadow-lg transition"
            >
              Deploy Free Business OS
            </button>
            <button 
              onClick={() => setAuthMode('login')}
              className="bg-slate-950 hover:bg-slate-900 text-slate-300 font-bold text-sm px-7 py-3.5 rounded-xl transition border border-slate-850"
            >
              Explore Console with Default Accounts
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 14 — PREMIUM INDUSTRIAL FOOTER */}
      <footer className="bg-slate-950 border-t border-slate-900 py-16 px-4 md:px-8 max-w-7xl mx-auto text-left text-xs text-slate-500 font-mono">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-12">
          
          <div className="col-span-2 space-y-3.5">
            <div className="flex items-center space-x-2">
              <div className="h-6 w-6 rounded bg-indigo-600 flex items-center justify-center text-white font-extrabold text-xs">
                LT
              </div>
              <span className="font-bold text-white tracking-wide">LUTRACK BOS PLATFORM</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed max-w-xs font-sans">
              High-performance, enterprise-grade Business Operating System designed for infrastructure, clinical PMOs, and scaling companies.
            </p>
            <p className="text-[10px]" suppressHydrationWarning>
              Current Server Time: 2026-05-20 UTC
            </p>
          </div>

          <div>
            <p className="text-white font-bold uppercase text-[10px] mb-3">BOS Modules</p>
            <ul className="space-y-2 text-[10.5px]">
              <li><a href="#showcase" className="hover:text-slate-300 transition">Execution Board</a></li>
              <li><a href="#crm-showcase" className="hover:text-slate-300 transition">CRM Infrastructure</a></li>
              <li><a href="#knowledge" className="hover:text-slate-300 transition">Relational SOPs</a></li>
              <li><a href="#ai-intelligence" className="hover:text-slate-300 transition">Cognitive Advice</a></li>
            </ul>
          </div>

          <div>
            <p className="text-white font-bold uppercase text-[10px] mb-3">Security & Compliance</p>
            <ul className="space-y-2 text-[10.5px]">
              <li><span className="text-slate-600">Client-Side Isolation</span></li>
              <li><span className="text-slate-600">ISO-27001 Crypt</span></li>
              <li><span className="text-slate-600">Secure Audit Enforcer</span></li>
              <li><span className="text-slate-600">RBAC Rule Engine</span></li>
            </ul>
          </div>

          <div>
            <p className="text-white font-bold uppercase text-[10px] mb-3">BOS Documentation</p>
            <ul className="space-y-2 text-[10.5px]">
              <li><span className="text-slate-600">Developer API Keys</span></li>
              <li><span className="text-slate-600">Deployment Slugs</span></li>
              <li><span className="text-slate-600">Next Router Guides</span></li>
              <li><span className="text-slate-600">CLI System Manual</span></li>
            </ul>
          </div>

          <div>
            <p className="text-white font-bold uppercase text-[10px] mb-3">Company</p>
            <ul className="space-y-2 text-[10.5px]">
              <li><span className="text-slate-600">Careers at BOS</span></li>
              <li><span className="text-slate-600">Enterprise SLA</span></li>
              <li><span className="text-slate-600">Platform Status</span></li>
              <li><span className="text-slate-600 font-bold text-indigo-400">Export ZIP Framework</span></li>
            </ul>
          </div>

        </div>

        <div className="border-t border-slate-900 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-slate-600">
          <p>&copy; 2026 LuTrack Business Operating System (BOS). All operations security certified.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-450 transition cursor-pointer">Security Protocol Compliance</span>
            <span>•</span>
            <span className="hover:text-slate-450 transition cursor-pointer">Sponsor: Kiem Dang Corp</span>
          </div>
        </div>
      </footer>

      {/* SECTION 15 — LOGIN & REGISTRATION ENTRY EXPERIENCE WITH CUSTOM ONBOARDING FLOW */}
      <AnimatePresence>
        {authMode !== 'none' && (
          <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-6 relative overflow-hidden"
            >
              
              {/* Close Button */}
              <button 
                onClick={() => {
                  setAuthMode('none');
                  setLoginError("");
                }}
                className="absolute top-4 right-4 text-slate-405 hover:text-white"
              >
                &times; Close
              </button>

              {/* 1. LOGIN MODE */}
              {authMode === 'login' && (
                <div className="space-y-5 text-left">
                  <div className="space-y-1">
                    <div className="h-8 w-8 rounded bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">LT</div>
                    <h3 className="text-lg font-bold text-white tracking-tight mt-2">Enter LuTrack Dashboard Console</h3>
                    <p className="text-xs text-slate-400">Initialize standard corporate operator credentials to log back in.</p>
                  </div>

                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Operator Email</label>
                      <input 
                        type="email" 
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="e.g. dangkiem9466@gmail.com"
                        className="w-full bg-slate-955 border border-slate-800 focus:border-indigo-650 rounded-lg p-2.5 text-xs text-white placeholder-slate-600 font-mono outline-hidden"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Security Passphrase</label>
                        <span className="text-[8px] text-indigo-400 font-mono cursor-pointer hover:underline">Self-recovering</span>
                      </div>
                      <input 
                        type="password" 
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••••••••"
                        className="w-full bg-slate-955 border border-slate-800 focus:border-indigo-650 rounded-lg p-2.5 text-xs text-white placeholder-slate-600 outline-hidden"
                      />
                    </div>

                    {loginError && (
                      <p className="text-[10px] text-rose-500 font-mono">{loginError}</p>
                    )}

                    <div className="pt-2 text-slate-400 text-[10px] bg-slate-950 p-2 rounded border border-slate-850">
                      💡 **Quick-Play Mode**: Type any email (e.g. your email) and proceed. The platform automatically authorizes and shifts into the active workspace demo sandbox!
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-505 text-white text-xs font-bold uppercase font-mono tracking-wider transition"
                    >
                      Authenticate Credentials & Enter
                    </button>
                  </form>

                  <div className="text-center pt-2">
                    <button 
                      onClick={() => setAuthMode('register')}
                      className="text-xs text-indigo-400 hover:underline"
                    >
                      Need to deploy a new workspace? Onboard Company
                    </button>
                  </div>
                </div>
              )}

              {/* 2. REGISTER / ONBOARDING STEPPED MATRIX */}
              {authMode === 'register' && (
                <div className="space-y-5 text-left">
                  
                  {/* Step headers */}
                  <div className="flex items-center justify-between border-b border-slate-850 pb-3">
                    <div className="h-6 w-6 rounded bg-indigo-650 flex items-center justify-center font-mono text-[10px] font-bold text-white">
                      LT
                    </div>
                    <div className="flex items-center space-x-2 text-[10px] font-mono font-bold">
                      <span className={onboardingStep === 1 ? 'text-indigo-400' : 'text-slate-500'}>1. Account</span>
                      <ChevronRight className="h-3 w-3 text-slate-705" />
                      <span className={onboardingStep === 2 ? 'text-indigo-400' : 'text-slate-500'}>2. Profile</span>
                      <ChevronRight className="h-3 w-3 text-slate-705" />
                      <span className={onboardingStep === 3 ? 'text-indigo-400' : 'text-slate-500'}>3. Core Modules</span>
                    </div>
                  </div>

                  <form onSubmit={handleRegisterSubmit} className="space-y-4">
                    
                    {/* STEP 1: Account credentials */}
                    {onboardingStep === 1 && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-white tracking-tight">Onboard Workspace Owner Credentials</h4>
                          <p className="text-xs text-slate-450 mb-2">Create the high-priority administrative keys for your corporate space.</p>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Primary Owner Email</label>
                          <input 
                            type="email" 
                            required
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            placeholder="e.g. founder@company.com"
                            className="w-full bg-slate-950 border border-slate-800 text-xs rounded-lg p-2.5 text-white outline-hidden placeholder-slate-600"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Passphrase</label>
                          <input 
                            type="password" 
                            required
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="••••••••••••••"
                            className="w-full bg-slate-950 border border-slate-800 text-xs rounded-lg p-2.5 text-white outline-hidden"
                          />
                        </div>

                        <div className="pt-4">
                          <button 
                            type="button"
                            onClick={() => {
                              if (!regEmail || !regPassword) {
                                alert("Please state credentials before proceeding.");
                                return;
                              }
                              setOnboardingStep(2);
                            }}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-505 rounded-lg text-xs font-bold font-mono uppercase tracking-wider text-white text-center flex items-center justify-center space-x-1"
                          >
                            <span>Proceed to Workspace Details</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* STEP 2: Workspace custom metadata */}
                    {onboardingStep === 2 && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-white tracking-tight font-sans">Workspace Branding & Sector Parameters</h4>
                          <p className="text-xs text-slate-450">These inputs configure default compliance templates and custom status boards.</p>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Workspace Instance Name</label>
                          <input 
                            type="text" 
                            required
                            value={regWorkspaceName}
                            onChange={(e) => setRegWorkspaceName(e.target.value)}
                            placeholder="e.g. Riverfront HQ Consortia"
                            className="w-full bg-slate-950 border border-slate-800 text-xs rounded-lg p-2.5 text-white outline-hidden placeholder-slate-600"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3.5">
                          <div className="space-y-1">
                            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Operational Sector</label>
                            <select 
                              value={regIndustry}
                              onChange={(e) => setRegIndustry(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-lg p-2 text-white outline-hidden font-mono"
                            >
                              <option>Construction & PMO</option>
                              <option>Healthcare Systems</option>
                              <option>Power & Solar Grid</option>
                              <option>Global Logistics</option>
                              <option>IT & Software Engineering</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Your Target Role</label>
                            <select 
                              value={regSponsorRole}
                              onChange={(e) => setRegSponsorRole(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 text-xs rounded-lg p-2 text-white outline-hidden font-mono"
                            >
                              <option>Executive Sponsor</option>
                              <option>PMO Specialist</option>
                              <option>Corporate Director</option>
                              <option>Operations Architect</option>
                              <option>Workspace Owner</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex gap-3 pt-4">
                          <button 
                            type="button"
                            onClick={() => setOnboardingStep(1)}
                            className="w-1/3 py-3 bg-slate-950 border border-slate-800 text-slate-400 rounded-lg text-xs font-bold font-mono uppercase text-center"
                          >
                            Back
                          </button>

                          <button 
                            type="button"
                            onClick={() => {
                              if (!regWorkspaceName) {
                                alert("Specify workspace name to trigger branding alignment.");
                                return;
                              }
                              setOnboardingStep(3);
                            }}
                            className="w-2/3 py-3 bg-indigo-600 hover:bg-indigo-505 text-white rounded-lg text-xs font-semibold text-center flex items-center justify-center space-x-1"
                          >
                            <span>Align Operating Modules</span>
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* STEP 3: Modules to enable */}
                    {onboardingStep === 3 && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-white tracking-tight font-sans">Toggle Core Business OS Modules</h4>
                          <p className="text-xs text-slate-450">LuTrack establishes precise bindings across these operating frameworks.</p>
                        </div>

                        <div className="space-y-2.5">
                          <label className="flex items-center gap-3 bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-xs font-mono cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={regEnabledModules.crm}
                              onChange={(e) => setRegEnabledModules({...regEnabledModules, crm: e.target.checked})}
                              className="accent-indigo-500 h-4 w-4"
                            />
                            <div>
                              <p className="text-white font-extrabold">1. Relational Client CRM</p>
                              <p className="text-[10px] text-slate-500">Tethers partner accounts directly to project workloads.</p>
                            </div>
                          </label>

                          <label className="flex items-center gap-3 bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-xs font-mono cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={regEnabledModules.tasks}
                              onChange={(e) => setRegEnabledModules({...regEnabledModules, tasks: e.target.checked})}
                              className="accent-indigo-500 h-4 w-4"
                            />
                            <div>
                              <p className="text-white font-extrabold">2. Pipeline Task Engine</p>
                              <p className="text-[10px] text-slate-500">Resource dispatch boards tracking capacity limits.</p>
                            </div>
                          </label>

                          <label className="flex items-center gap-3 bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-xs font-mono cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={regEnabledModules.wiki}
                              onChange={(e) => setRegEnabledModules({...regEnabledModules, wiki: e.target.checked})}
                              className="accent-indigo-500 h-4 w-4"
                            />
                            <div>
                              <p className="text-white font-extrabold">3. Relational SOP wiki (Knowledge)</p>
                              <p className="text-[10px] text-slate-500">Archive structural directions & ISO compliance.</p>
                            </div>
                          </label>
                        </div>

                        <div className="flex gap-3 pt-4">
                          <button 
                            type="button"
                            onClick={() => setOnboardingStep(2)}
                            className="w-1/3 py-3 bg-slate-950 border border-slate-800 text-slate-400 rounded-lg text-xs font-bold uppercase font-mono text-center"
                          >
                            Back
                          </button>

                          <button 
                            type="submit"
                            className="w-2/3 py-3 bg-emerald-650 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider font-mono text-center flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10"
                          >
                            <Zap className="h-4 w-4 animate-bounce" /> Provision OS Workspace
                          </button>
                        </div>
                      </div>
                    )}

                  </form>

                  <div className="text-center pt-2">
                    <button 
                      onClick={() => setAuthMode('login')}
                      className="text-xs text-indigo-400 hover:underline"
                    >
                      Already registered? Launch Admin Console
                    </button>
                  </div>

                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
