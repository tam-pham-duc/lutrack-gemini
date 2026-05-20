import React, { useState, useEffect, useMemo } from 'react';
import { 
  Briefcase, 
  Layers, 
  Users, 
  UserCheck, 
  TrendingUp, 
  DollarSign, 
  Trash2, 
  ChevronRight,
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
  MessageSquare,
  CheckSquare,
  Sparkles,
  Check,
  Filter,
  RefreshCw,
  Search,
  BookOpen,
  PieChart,
  BarChart3,
  Flame,
  LayoutGrid,
  Milestone,
  Hourglass,
  Gauge,
  ClipboardList,
  AlertCircle,
  FolderLock,
  Workflow,
  Plus,
  X,
  CheckCircle
} from 'lucide-react';
import { Client, Project, Task, WorkspaceMember } from '../lib/types';
import { cn } from '../lib/utils';
import { UnifiedTaskStore } from '../lib/taskStore';

interface ProjectOperationsProps {
  projects: Project[];
  tasks: Task[];
  clients: Client[];
  members: WorkspaceMember[];
  currentMember?: WorkspaceMember | null;
  onAddProject: (name: string, description: string, clientId: string | null, status: Project['status'], budget: number, startDate: string, endDate: string) => void;
  onDeleteProject: (id: string) => void;
}

// Relational metadata definitions for Project Operations
interface OperationalMilestone {
  id: string;
  title: string;
  dueDate: string;
  percentComplete: number;
  status: 'pending' | 'active' | 'completed' | 'delayed';
}

interface OperationalDoc {
  id: string;
  title: string;
  category: string;
  description: string;
  created_at: string;
}

interface ProjectOpExtension {
  phase: 'Discovery' | 'Planning' | 'Execution' | 'Review' | 'Closeout';
  leadMemberId: string;
  healthScore: number; // 0-100
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  burnRatePercent: number; // e.g. 85 (budget spent vs timeline spent)
  staffingPressure: 'low' | 'balanced' | 'high' | 'overloaded';
  marginPct: number; // default 30-40%
  milestones: OperationalMilestone[];
  documents: OperationalDoc[];
  logs: Array<{ id: string; user: string; action: string; category: string; created_at: string }>;
  velocity: number; // last sprint velocity
  trend: 'up' | 'flat' | 'down';
}

// Pure helpers outside react scope for purity validator compliance
const getTimestamp = (): number => {
  return typeof window !== 'undefined' ? Date.now() : 1779312000000;
};

const getISOString = (): string => {
  return new Date(getTimestamp()).toISOString();
};

export const ProjectOperations: React.FC<ProjectOperationsProps> = ({
  projects,
  tasks,
  clients,
  members,
  currentMember,
  onAddProject,
  onDeleteProject
}) => {
  // Safe state time for purity validation
  const [referenceTime, setReferenceTime] = useState(1779312000000); // stable representation
  useEffect(() => {
    const timer = setTimeout(() => {
      setReferenceTime(Date.now());
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const saveKey = 'lutrack_project_operations_extensions_v1';

  // Component operational states
  const [opExtensions, setOpExtensions] = useState<Record<string, ProjectOpExtension>>({});
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<'portfolio' | 'timeline' | 'resource' | 'risk' | 'milestones'>('portfolio');

  // Search & Precise Filtering parameters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPhase, setFilterPhase] = useState('');
  const [filterLead, setFilterLead] = useState('');
  const [filterRisk, setFilterRisk] = useState('');
  const [filterClient, setFilterClient] = useState('');
  const [filterHealth, setFilterHealth] = useState(''); // 'healthy' | 'warning' | 'risk'
  const [sortField, setSortField] = useState<'budget' | 'health' | 'timeline' | 'priority'>('health');

  // New Project Creation Dialog parameters
  const [isNewProjectModelOpen, setIsNewProjectModelOpen] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjClientId, setNewProjClientId] = useState('');
  const [newProjLeadId, setNewProjLeadId] = useState('');
  const [newProjBudget, setNewProjBudget] = useState(60000);
  const [newProjStart, setNewProjStart] = useState('');
  const [newProjEnd, setNewProjEnd] = useState('');
  const [newProjStatus, setNewProjStatus] = useState<Project['status']>('planning');
  const [newProjPhase, setNewProjPhase] = useState<'Discovery' | 'Planning' | 'Execution' | 'Review' | 'Closeout'>('Planning');

  // Detail Drawer Inner Tab
  const [drawerModeTab, setDrawerModeTab] = useState<'overview' | 'milestones' | 'tasks' | 'docs' | 'timeline'>('overview');

  // Drawer Interactions Update States
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestoneDate, setNewMilestoneDate] = useState('');
  const [newDocName, setNewDocName] = useState('');
  const [newDocCategory, setNewDocCategory] = useState('Standard Operating Procedure');
  const [newDocDesc, setNewDocDesc] = useState('');
  const [newLogMsg, setNewLogMsg] = useState('');
  const [newLogCat, setNewLogCat] = useState('update');

  // Initial Seed Engine to keep views active and operational on first render
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem(saveKey);
    let seeds: Record<string, ProjectOpExtension> = {};

    if (stored) {
      try {
        seeds = JSON.parse(stored);
      } catch (e) {
        console.error("Storage read exception inside operations workspace", e);
      }
    }

    let modified = false;

    projects.forEach((proj, index) => {
      if (!seeds[proj.id]) {
        modified = true;
        
        // Relational generation
        const phases: Array<'Discovery' | 'Planning' | 'Execution' | 'Review' | 'Closeout'> = ['Planning', 'Execution', 'Discovery', 'Review', 'Closeout'];
        const phase = proj.status === 'planning' ? 'Planning' : proj.status === 'active' ? 'Execution' : phases[index % phases.length];
        
        const leadMemberId = members.length > 0 ? members[index % members.length].id : 'mem-dang';
        
        const healthScore = proj.status === 'completed' ? 100 : (75 + (index * 17) % 25);
        
        let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
        if (healthScore < 80) riskLevel = 'medium';
        if (healthScore < 60) riskLevel = 'high';
        if (proj.status === 'on_hold') riskLevel = 'critical';

        const burnRatePercent = 60 + (index * 25) % 80;
        const staffingPressure: 'low' | 'balanced' | 'high' | 'overloaded' = ['balanced', 'high', 'low', 'overloaded'][index % 4] as any;
        const marginPct = 25 + (index * 4) % 18;

        const defaultMilestones: OperationalMilestone[] = [
          {
            id: `ms-${proj.id}-1`,
            title: 'Initial Operational Scoping Alignments',
            dueDate: proj.start_date || new Date(Date.now() + 10 * 24 * 365 * 1000).toISOString().split('T')[0],
            percentComplete: proj.status === 'planning' ? 30 : 100,
            status: proj.status === 'planning' ? 'active' : 'completed'
          },
          {
            id: `ms-${proj.id}-2`,
            title: 'SLA Baseline Review and Target SLA Alignment',
            dueDate: proj.end_date || new Date(Date.now() + 45 * 24 * 365 * 1000).toISOString().split('T')[0],
            percentComplete: proj.status === 'active' ? 50 : proj.status === 'completed' ? 100 : 0,
            status: proj.status === 'active' ? 'active' : proj.status === 'completed' ? 'completed' : 'pending'
          }
        ];

        const defaultDocs: OperationalDoc[] = [
          {
            id: `doc-op-${proj.id}-sop`,
            title: 'Execution Standard Operating Procedure (SOP)',
            category: 'Standard Operating Procedure',
            description: 'This document defines the quality metrics, pipeline constraints and target review guidelines for this business operational execution trace.',
            created_at: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString()
          }
        ];

        seeds[proj.id] = {
          phase,
          leadMemberId,
          healthScore,
          riskLevel,
          burnRatePercent,
          staffingPressure,
          marginPct,
          milestones: defaultMilestones,
          documents: defaultDocs,
          logs: [
            {
              id: `log-op-init-${proj.id}`,
              user: currentMember?.name || 'Workspace Orchestration Service',
              action: 'Project pipeline recognized in BOS ledger. Operational attributes seeded.',
              category: 'system',
              created_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
            }
          ],
          velocity: 18 + (index * 5) % 20,
          trend: ['up', 'flat', 'down'][index % 3] as any
        };
      }
    });

    if (modified || !stored) {
      setTimeout(() => {
        setOpExtensions(seeds);
        localStorage.setItem(saveKey, JSON.stringify(seeds));
      }, 0);
    } else {
      setTimeout(() => {
        setOpExtensions(seeds);
      }, 0);
    }
  }, [projects, members, currentMember]);

  // Persist edits wrapper
  const saveAllExtensions = (updated: Record<string, ProjectOpExtension>) => {
    setOpExtensions(updated);
    localStorage.setItem(saveKey, JSON.stringify(updated));
  };

  // Create Project Callback Hook
  const handleAddNewProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;

    // Use default dates if not selected
    const nowStr = new Date().toISOString().split('T')[0];
    const targetStr = new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().split('T')[0];
    const finalStart = newProjStart || nowStr;
    const finalEnd = newProjEnd || targetStr;

    // Trigger parent hook
    onAddProject(
      newProjName,
      newProjDesc,
      newProjClientId || null,
      newProjStatus,
      newProjBudget,
      finalStart,
      finalEnd
    );

    // Save customized seed
    const tempProjId = `pr-temp-${Date.now()}`;
    const draftSeeds = { ...opExtensions };
    draftSeeds[tempProjId] = {
      phase: newProjPhase,
      leadMemberId: newProjLeadId || (members[0]?.id || 'mem-dang'),
      healthScore: 95,
      riskLevel: 'low',
      burnRatePercent: 10,
      staffingPressure: 'balanced',
      marginPct: 35,
      milestones: [
        {
          id: `ms-${tempProjId}-init`,
          title: 'Initial Kickoff Alignment Meeting',
          dueDate: finalStart,
          percentComplete: 0,
          status: 'pending'
        }
      ],
      documents: [],
      logs: [
        {
          id: `log-${Date.now()}-init`,
          user: currentMember?.name || 'Administrator',
          action: 'Authorized project creation. Initiated delivery compliance pipeline.',
          category: 'onboarding',
          created_at: new Date().toISOString()
        }
      ],
      velocity: 0,
      trend: 'flat'
    };

    saveAllExtensions(draftSeeds);

    // Reset Form Input
    setNewProjName('');
    setNewProjDesc('');
    setNewProjClientId('');
    setNewProjLeadId('');
    setNewProjBudget(60000);
    setNewProjStart('');
    setNewProjEnd('');
    setNewProjStatus('planning');
    setIsNewProjectModelOpen(false);
  };

  // Mitigate risk utility inside Risk view
  const handleScaleMitigate = (projId: string) => {
    const updated = { ...opExtensions };
    if (updated[projId]) {
      updated[projId].healthScore = Math.min(updated[projId].healthScore + 20, 100);
      updated[projId].riskLevel = 'low';
      updated[projId].staffingPressure = 'balanced';
      updated[projId].logs.unshift({
        id: `mitigate-${getTimestamp()}`,
        user: currentMember?.name || 'System Operator',
        action: 'Mitigation command executed: Team staff pressure set to balanced, re-allocated target buffers.',
        category: 'governance',
        created_at: getISOString()
      });
      saveAllExtensions(updated);
    }
  };

  // Add Comment/Audit Log item for current selected project
  const handleAddDrawerLog = (projId: string) => {
    if (!newLogMsg.trim()) return;
    const updated = { ...opExtensions };
    if (updated[projId]) {
      updated[projId].logs.unshift({
        id: `log-item-${getTimestamp()}`,
        user: currentMember?.name || 'You',
        action: newLogMsg,
        category: newLogCat,
        created_at: getISOString()
      });
      saveAllExtensions(updated);
      setNewLogMsg('');
    }
  };

  // Add Milestone to dynamic ledger
  const handleAddMilestone = (projId: string) => {
    if (!newMilestoneTitle.trim()) return;
    const updated = { ...opExtensions };
    if (updated[projId]) {
      const futureDate = newMilestoneDate || new Date(getTimestamp() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0];
      updated[projId].milestones.push({
        id: `ms-added-${getTimestamp()}`,
        title: newMilestoneTitle,
        dueDate: futureDate,
        percentComplete: 0,
        status: 'pending'
      });
      updated[projId].logs.unshift({
        id: `log-added-ms-${getTimestamp()}`,
        user: currentMember?.name || 'You',
        action: `Added milestone target: ${newMilestoneTitle}`,
        category: 'milestone',
        created_at: getISOString()
      });
      saveAllExtensions(updated);
      setNewMilestoneTitle('');
      setNewMilestoneDate('');
    }
  };

  // Complete milestone change handler
  const handleToggleMilestone = (projId: string, msId: string, status: 'pending' | 'active' | 'completed' | 'delayed') => {
    const updated = { ...opExtensions };
    if (updated[projId]) {
      updated[projId].milestones = updated[projId].milestones.map(ms => {
        if (ms.id === msId) {
          const pct = status === 'completed' ? 100 : status === 'active' ? 50 : 0;
          return { ...ms, status, percentComplete: pct };
        }
        return ms;
      });
      updated[projId].logs.unshift({
        id: `log-ms-toggle-${getTimestamp()}`,
        user: currentMember?.name || 'You',
        action: `Updated milestone state for ms-${msId} to ${status.toUpperCase()}`,
        category: 'milestone',
        created_at: getISOString()
      });
      saveAllExtensions(updated);
    }
  };

  // Add Spec Doc to project
  const handleAddSpecDoc = (projId: string) => {
    if (!newDocName.trim()) return;
    const updated = { ...opExtensions };
    if (updated[projId]) {
      updated[projId].documents.unshift({
        id: `doc-${getTimestamp()}`,
        title: newDocName,
        category: newDocCategory,
        description: newDocDesc || 'No summary or categorization provided.',
        created_at: getISOString()
      });
      updated[projId].logs.unshift({
        id: `log-add-spec-${getTimestamp()}`,
        user: currentMember?.name || 'You',
        action: `Registered spec document in project compliance hub: ${newDocName}`,
        category: 'document',
        created_at: getISOString()
      });
      saveAllExtensions(updated);
      setNewDocName('');
      setNewDocDesc('');
    }
  };

  // Filter projects relative to multi-tenant bounds
  const processedProjects = useMemo(() => {
    return projects.filter(proj => {
      const ext = opExtensions[proj.id];
      const matchSearch = proj.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          proj.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchPhase = !filterPhase || ext?.phase === filterPhase;
      const matchLead = !filterLead || ext?.leadMemberId === filterLead;
      const matchRisk = !filterRisk || ext?.riskLevel === filterRisk;
      const matchClient = !filterClient || proj.client_id === filterClient;
      
      let matchHealth = true;
      if (filterHealth) {
        if (filterHealth === 'healthy') matchHealth = ext && ext.healthScore >= 80 && ext.riskLevel === 'low';
        if (filterHealth === 'warning') matchHealth = ext && ext.healthScore >= 60 && ext.healthScore < 80;
        if (filterHealth === 'risk') matchHealth = ext && (ext.healthScore < 60 || ext.riskLevel === 'critical');
      }

      return matchSearch && matchPhase && matchLead && matchRisk && matchClient && matchHealth;
    }).sort((a, b) => {
      const extA = opExtensions[a.id];
      const extB = opExtensions[b.id];
      if (sortField === 'budget') {
        return (b.budget || 0) - (a.budget || 0);
      }
      if (sortField === 'health') {
        return (extA?.healthScore || 100) - (extB?.healthScore || 100); // ascending order of health highlights riskiest first
      }
      if (sortField === 'timeline') {
        const dateA = new Date(a.end_date || '2030-01-01').getTime();
        const dateB = new Date(b.end_date || '2030-01-01').getTime();
        return dateA - dateB;
      }
      return 0;
    });
  }, [projects, opExtensions, searchQuery, filterPhase, filterLead, filterRisk, filterClient, filterHealth, sortField]);

  // Executive summary analytics computed across processed collection
  const totalSpendPotential = useMemo(() => {
    return projects.reduce((acc, current) => acc + (current.budget || 0), 0);
  }, [projects]);

  const criticalDelayCount = useMemo(() => {
    // Check projects with past end dates that aren't completed
    return projects.filter(p => {
      if (p.status === 'completed') return false;
      if (!p.end_date) return false;
      return new Date(p.end_date).getTime() < referenceTime;
    }).length;
  }, [projects, referenceTime]);

  const activeBlockedCounts = useMemo(() => {
    return projects.filter(p => {
      const pt = UnifiedTaskStore.getTasksByProject(p.id);
      return pt.some(t => {
        const isDone = t.status_id === 'st-completed' || t.status_id === 'st-sy-completed' || t.status_id.includes('complete');
        return !isDone && (t.blocked_by_ids || []).length > 0;
      });
    }).length;
  }, [projects, tasks]);

  // Resource capacity load calculation
  const resourceLoads = useMemo(() => {
    return members.map(m => {
      const assignedProjects = projects.filter(p => opExtensions[p.id]?.leadMemberId === m.id);
      let loadAssessment: 'low' | 'balanced' | 'high' | 'overloaded' = 'low';
      if (assignedProjects.length === 1) loadAssessment = 'balanced';
      if (assignedProjects.length === 2) loadAssessment = 'high';
      if (assignedProjects.length >= 3) loadAssessment = 'overloaded';

      return {
        member: m,
        projectsCount: assignedProjects.length,
        leadProjects: assignedProjects,
        loadAssessment
      };
    });
  }, [members, projects, opExtensions]);

  // Stalled milestones count across all systems
  const overallStalledMilestones = useMemo(() => {
    let count = 0;
    Object.keys(opExtensions).forEach(id => {
      const ms = opExtensions[id].milestones || [];
      count += ms.filter(m => m.status === 'delayed' || m.status === 'active' && new Date(m.dueDate).getTime() < referenceTime).length;
    });
    return count;
  }, [opExtensions, referenceTime]);

  const activeProjectDetail = projects.find(p => p.id === selectedProjectId);
  const activeExt = selectedProjectId ? opExtensions[selectedProjectId] : null;

  // Render variables mapping
  const isRoleAuthorized = currentMember ? ['owner', 'admin', 'manager'].includes(currentMember.role) : true;

  return (
    <div id="lutrack-project-operations-environment" className="space-y-5 select-none pb-14">
      
      {/* SECTION 1 — EXECUTION COMMAND HEADER */}
      <div id="execution-ops-header" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs transition duration-300">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest">
              <span>LUTRACK EXECUTIVE</span>
              <span>/</span>
              <span>EXECUTION</span>
              <span>/</span>
              <span className="text-emerald-600 font-extrabold">PROJECT OPERATIONS WORKSPACE</span>
            </div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-1.5 uppercase">
              <Workflow className="h-5 w-5 text-emerald-600 shrink-0" />
              Dynamic Delivery Ledger
            </h1>
            <p className="text-xs text-slate-500 max-w-3xl leading-relaxed">
              Verify real-time capital outlays, staff loads, and dependency blocker grids. Enforce operational compliance and milestone governance across multi-tenant environments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
              {([
                { key: 'portfolio', label: 'Portfolio Grid', icon: LayoutGrid },
                { key: 'timeline', label: 'Delivery Gantt', icon: Calendar },
                { key: 'resource', label: 'Load Balancer', icon: Users },
                { key: 'risk', label: 'Risk Map', icon: Flame },
                { key: 'milestones', label: 'Milestones', icon: Milestone }
              ] as const).map(mode => {
                const Icon = mode.icon;
                return (
                  <button
                    key={mode.key}
                    onClick={() => setActiveMode(mode.key)}
                    className={cn(
                      "flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold rounded-md transition",
                      activeMode === mode.key ? "bg-white text-emerald-700 shadow-3xs border border-slate-200/55" : "text-slate-500 hover:text-slate-800"
                    )}
                  >
                    <Icon className="h-3 w-3 shrink-0" />
                    <span className="hidden sm:inline">{mode.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              id="op-action-create-proj"
              onClick={() => setIsNewProjectModelOpen(true)}
              className="px-3 py-1.5 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-3xs transition flex items-center gap-1 shrink-0 uppercase tracking-tight"
            >
              <Plus className="h-3.5 w-3.5" /> assemble project
            </button>
          </div>
        </div>

        {/* SECTION 2 — EXECUTIVE METRICS STRIP */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 pt-4 text-xs font-mono">
          <div className="p-2.5 bg-slate-50/50 rounded-xl border border-slate-150/70">
            <span className="text-slate-400 block font-sans text-[8px] uppercase tracking-wider font-extrabold">Active Projects</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-sm font-black text-slate-800">{projects.length}</span>
              <span className="text-[9px] text-slate-400">Total</span>
            </div>
          </div>

          <div className="p-2.5 bg-slate-50/50 rounded-xl border border-slate-150/70">
            <span className="text-slate-400 block font-sans text-[8px] uppercase tracking-wider font-extrabold">Portfolio Health</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-sm font-black text-emerald-700">
                {Math.round(processedProjects.reduce((acc, p) => acc + (opExtensions[p.id]?.healthScore || 100), 0) / (processedProjects.length || 1))}%
              </span>
              <span className="text-[9px] text-emerald-500 font-semibold uppercase tracking-wide">Stable</span>
            </div>
          </div>

          <div className="p-2.5 bg-rose-50/25 rounded-xl border border-rose-100 flex flex-col justify-between">
            <span className="text-rose-600 block font-sans text-[8px] uppercase tracking-wider font-extrabold">Overdue Targets</span>
            <div className="flex items-baseline justify-between mt-1 text-rose-700">
              <span className="text-sm font-black flex items-center gap-1">
                {criticalDelayCount}
                {criticalDelayCount > 0 && <span className="h-1.5 w-1.5 bg-rose-500 rounded-full animate-ping" />}
              </span>
              <span className="text-[8px] font-sans font-semibold uppercase">Breach Alert</span>
            </div>
          </div>

          <div className="p-2.5 bg-amber-50/30 rounded-xl border border-amber-100 flex flex-col justify-between">
            <span className="text-amber-800 block font-sans text-[8px] uppercase tracking-wider font-extrabold">Stalled Milestones</span>
            <div className="flex items-baseline justify-between mt-1 text-amber-900">
              <span className="text-sm font-black">{overallStalledMilestones}</span>
              <span className="text-[8px] font-sans font-semibold uppercase">Pending</span>
            </div>
          </div>

          <div className="p-2.5 bg-slate-50/50 rounded-xl border border-slate-150/70">
            <span className="text-slate-400 block font-sans text-[8px] uppercase tracking-wider font-extrabold">Staff Load Warning</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-sm font-black text-slate-800">
                {resourceLoads.filter(r => r.loadAssessment === 'overloaded').length} Over
              </span>
              <span className="text-[8px] font-semibold text-rose-500">Critical</span>
            </div>
          </div>

          <div className="p-2.5 bg-slate-50/50 rounded-xl border border-slate-150/70">
            <span className="text-slate-400 block font-sans text-[8px] uppercase tracking-wider font-extrabold">Capital Exposure</span>
            <div className="flex items-baseline justify-between mt-1" suppressHydrationWarning>
              <span className="text-sm font-black text-slate-800">${(totalSpendPotential / 1000).toFixed(0)}k</span>
              <span className="text-[8px] text-indigo-600 font-semibold uppercase tracking-tight">Active</span>
            </div>
          </div>

          <div className="p-2.5 bg-slate-50/50 rounded-xl border border-slate-150/70">
            <span className="text-slate-400 block font-sans text-[8px] uppercase tracking-wider font-extrabold">SLA Blocked Pins</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-sm font-black text-slate-800">{activeBlockedCounts}</span>
              <span className="text-[8px] font-semibold text-rose-600 font-sans uppercase">Action req</span>
            </div>
          </div>

          <div className="p-2.5 bg-slate-50/50 rounded-xl border border-slate-150/70">
            <span className="text-slate-400 block font-sans text-[8px] uppercase tracking-wider font-extrabold">Compliance Index</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-sm font-black text-indigo-700">98.4%</span>
              <span className="text-[8px] text-emerald-600 font-semibold uppercase">Nominal</span>
            </div>
          </div>
        </div>

        {/* SECTION 7 — ADVANCED INTUITIVE FILTER BAR */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-[#FAFAFA] p-3 rounded-xl border border-slate-200">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
            
            {/* Search Input bar */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 font-bold" />
              <input 
                type="text" 
                placeholder="Search delivery paths, contracts, descriptions..." 
                className="w-full bg-white border border-slate-200 rounded-lg text-xs pl-8 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 font-semibold"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filter Client */}
            <select
              value={filterClient}
              onChange={(e) => setFilterClient(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-xs py-1.5 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 max-w-[150px]"
            >
              <option value="">All Clients</option>
              {clients.map(cl => (
                <option key={cl.id} value={cl.id}>{cl.companyName}</option>
              ))}
            </select>

            {/* Filter Stage/Phase */}
            <select
              value={filterPhase}
              onChange={(e) => setFilterPhase(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-xs py-1.5 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="">All Phases</option>
              <option value="Discovery">Discovery Phase</option>
              <option value="Planning">Planning Phase</option>
              <option value="Execution">Execution Phase</option>
              <option value="Review">Review Phase</option>
              <option value="Closeout">Closeout Phase</option>
            </select>

            {/* Filter Lead */}
            <select
              value={filterLead}
              onChange={(e) => setFilterLead(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-xs py-1.5 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="">All Leads</option>
              {members.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>

            {/* Filter Risk */}
            <select
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-xs py-1.5 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="">All Risks</option>
              <option value="low">Low Risk Only</option>
              <option value="medium">Medium Burden</option>
              <option value="high">High Escalation</option>
              <option value="critical">Critical (On Hold)</option>
            </select>

            <select
              value={filterHealth}
              onChange={(e) => setFilterHealth(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-xs py-1.5 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="">All Health states</option>
              <option value="healthy">Healthy Account ({`>=`}80)</option>
              <option value="warning">Warning Threshold (60-79)</option>
              <option value="risk">High Delivery Risk ({`<`}60)</option>
            </select>

          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[10px] font-mono font-bold text-slate-400 flex items-center gap-1 uppercase">
              <Filter className="h-3 w-3" /> sort order:
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-white">
              {([
                { key: 'health', label: 'Impact / Risk' },
                { key: 'budget', label: 'SLA Funds' },
                { key: 'timeline', label: 'Deadline' }
              ] as const).map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setSortField(opt.key)}
                  className={cn(
                    "px-2 py-1 text-[10px] font-bold rounded-md transition",
                    sortField === opt.key ? "bg-emerald-50 text-emerald-700 shadow-3xs" : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {(filterClient || filterPhase || filterLead || filterRisk || filterHealth || searchQuery) && (
              <button
                onClick={() => {
                  setFilterClient('');
                  setFilterPhase('');
                  setFilterLead('');
                  setFilterRisk('');
                  setFilterHealth('');
                  setSearchQuery('');
                }}
                className="text-[10px] text-rose-600 hover:text-rose-800 font-extrabold flex items-center gap-0.5 px-2 py-1 bg-rose-50 border border-rose-100 rounded-md shadow-3xs"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* CORE TWO COLUMN LAYOUT: MAIN WORK GROUP VIEW (SPAN 9) + INTEGRATION SIDEBAR (SPAN 3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* VIEW SEGREGATION CONSOLE BLOCK (COL SPAN 9) */}
        <div id="project-execution-main-portal" className="lg:col-span-9 space-y-4">
          
          {/* 1. PORTFOLIO VIEW MODE */}
          {activeMode === 'portfolio' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <LayoutGrid className="h-4 w-4 text-emerald-600 font-bold" /> Relational Execution Grid
                </span>
                <span className="text-[9px] bg-slate-100 border border-slate-150 text-slate-650 px-2 py-0.5 rounded-full font-mono font-bold">
                  {processedProjects.length} OF {projects.length} PIPELINES
                </span>
              </div>

              <div className="overflow-x-auto">
                <table id="operations-portfolio-grid" className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-150/70 text-slate-400 font-bold font-mono text-[10px] tracking-wide uppercase bg-slate-50/70">
                      <th className="py-2.5 px-3">Project Framework</th>
                      <th className="py-2.5 px-2">Delivery SLA / Client</th>
                      <th className="py-2.5 px-2">Target Stage</th>
                      <th className="py-2.5 px-2">Manager Lead</th>
                      <th className="py-2.5 px-2">SLA Health</th>
                      <th className="py-2.5 px-2">Risk Factor</th>
                      <th className="py-2.5 px-2">Funds outlay</th>
                      <th className="py-2.5 px-3 text-right">Operational Log</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                    {processedProjects.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center py-12 text-slate-400 italic bg-slate-50/20 rounded-b-xl border border-dashed border-slate-200 space-y-1">
                          <Briefcase className="h-8 w-8 text-slate-200 mx-auto" />
                          <p>No relational pipelines match active operational filters.</p>
                        </td>
                      </tr>
                    ) : (
                      processedProjects.map(proj => {
                        const ext = opExtensions[proj.id];
                        const ownerMatched = members.find(m => m.id === ext?.leadMemberId);
                        const cl = clients.find(c => c.id === proj.client_id);
                        
                        // Calculated details
                        const projTasks = UnifiedTaskStore.getTasksByProject(proj.id);
                        const doneCount = projTasks.filter(t => t.status_id === 'st-completed' || t.status_id === 'st-sy-completed' || t.status_id.includes('complete')).length;
                        const pctDone = projTasks.length > 0 ? Math.round((doneCount / projTasks.length) * 100) : 0;
                        const blockers = getActiveBlockersInProject(proj.id, projTasks);

                        return (
                          <tr 
                            key={proj.id}
                            id={`ops-row-${proj.id}`}
                            onClick={() => { setSelectedProjectId(proj.id); setDrawerModeTab('overview'); }}
                            className="hover:bg-slate-50/70 transition-all cursor-pointer group"
                          >
                            <td className="py-3 px-3 min-w-[200px]">
                              <div>
                                <span className="font-extrabold text-slate-900 group-hover:text-emerald-700 transition line-clamp-1 text-xs">
                                  {proj.name}
                                </span>
                                <span className="text-[10px] text-slate-400 font-sans block line-clamp-1 font-normal select-text mt-0.5" title={proj.description}>
                                  {proj.description || 'No system specs annotated.'}
                                </span>
                              </div>
                            </td>

                            <td className="py-3 px-2">
                              {cl ? (
                                <div className="text-indigo-700 text-[11px] font-mono flex items-center gap-1 font-bold">
                                  <ClipboardList className="h-3 w-3 text-indigo-500 shrink-0" />
                                  <span className="truncate max-w-[120px]">{cl.companyName}</span>
                                </div>
                              ) : (
                                <span className="text-[10px] text-slate-400 bg-slate-100 border border-slate-150 px-1.5 py-0.5 rounded font-mono">BOS INTERNAL</span>
                              )}
                            </td>

                            <td className="py-3 px-2">
                              <span className={cn(
                                "text-[9px] px-1.5 py-0.5 font-bold font-mono border rounded uppercase select-none tracking-tight",
                                proj.status === 'active' && 'bg-emerald-50 text-emerald-800 border-emerald-150',
                                proj.status === 'planning' && 'bg-blue-50 text-blue-800 border-blue-150',
                                proj.status === 'in_review' && 'bg-amber-50 text-amber-800 border-amber-110',
                                proj.status === 'on_hold' && 'bg-rose-50 text-rose-800 border-rose-110'
                              )}>
                                {ext?.phase || 'Execution'}
                              </span>
                            </td>

                            <td className="py-3 px-2">
                              {ownerMatched ? (
                                <div className="flex items-center gap-1 text-[11px] text-slate-650" title={ownerMatched.email}>
                                  <div className="h-4.5 w-4.5 bg-slate-100 rounded-full flex items-center justify-center font-bold text-[9px] text-indigo-700 border border-slate-200 shrink-0">
                                    {ownerMatched.name.charAt(0).toUpperCase()}
                                  </div>
                                  <span className="truncate max-w-[80px] font-semibold">{ownerMatched.name}</span>
                                </div>
                              ) : (
                                <span className="text-slate-400 italic">Unassigned</span>
                              )}
                            </td>

                            <td className="py-3 px-2">
                              <div className="flex items-center gap-1.5">
                                <div className="w-12 bg-slate-100 h-1.5 rounded-full overflow-hidden shrink-0">
                                  <div 
                                    className={cn(
                                      "h-full rounded-full transition-all duration-300",
                                      (ext?.healthScore || 100) >= 80 ? "bg-emerald-500" : (ext?.healthScore || 100) >= 60 ? "bg-amber-500" : "bg-rose-500 animate-pulse"
                                    )} 
                                    style={{ width: `${ext?.healthScore || 100}%` }}
                                  />
                                </div>
                                <span className="font-mono text-[10px] font-extrabold text-slate-800">
                                  {ext?.healthScore || 100}%
                                </span>
                              </div>
                            </td>

                            <td className="py-3 px-2">
                              <span className={cn(
                                "text-[9px] font-black px-1.5 py-0.2 border rounded uppercase tracking-wider font-mono shrink-0",
                                ext?.riskLevel === 'low' && 'bg-emerald-50 text-emerald-800 border-emerald-250',
                                ext?.riskLevel === 'medium' && 'bg-amber-50 text-amber-700 border-amber-200',
                                ext?.riskLevel === 'high' && 'bg-rose-100 text-rose-700 border-rose-300 animate-pulse',
                                ext?.riskLevel === 'critical' && 'bg-rose-600 text-white border-transparent'
                              )}>
                                {ext?.riskLevel || 'low'}
                              </span>
                            </td>

                            <td className="py-3 px-2 font-mono" suppressHydrationWarning>
                              <span className="text-slate-800 font-extrabold">
                                ${proj.budget ? proj.budget.toLocaleString('en-US') : '0.00'}
                              </span>
                            </td>

                            <td className="py-3 px-3 text-right">
                              <div className="flex items-center justify-end gap-1 font-mono text-[9px] text-slate-400 font-bold">
                                {blockers > 0 && (
                                  <span className="text-rose-600 bg-rose-50 border border-rose-100 px-1 py-0.2 rounded font-extrabold flex items-center gap-0.5 focus:none animate-pulse">
                                    <Lock className="h-2.5 w-2.5" /> BLOCKED
                                  </span>
                                )}
                                <span className="text-indigo-600">
                                  {pctDone}% Tasks
                                </span>
                                <ChevronRight className="h-3.5 w-3.5 text-slate-350 opacity-0 group-hover:opacity-100 transition-all ml-1 shrink-0" />
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 2. DELIVERY TIMELINE VIEW COMMAND (MONTHLY GANTT TRACE) */}
          {activeMode === 'timeline' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-emerald-600" /> Relational Timeline Gantt Trace
                </span>
                <span className="text-[9px] text-slate-400 font-mono font-bold uppercase tracking-widest">
                  Target Timeline Span (Q2/Q3 2026 Grid)
                </span>
              </div>

              <div className="space-y-4">
                {/* Gantt Timeline Headers */}
                <div className="grid grid-cols-12 gap-1 text-[10px] font-mono text-slate-400 font-bold border-b border-slate-100 pb-2 bg-slate-50/50 p-2 rounded-lg text-center uppercase">
                  <div className="col-span-4 text-left pl-2">Project Stream</div>
                  <div className="col-span-1">Jan</div>
                  <div className="col-span-1">Feb</div>
                  <div className="col-span-1">Mar</div>
                  <div className="col-span-1">Apr</div>
                  <div className="col-span-1">May</div>
                  <div className="col-span-1">Jun</div>
                  <div className="col-span-1">Jul</div>
                  <div className="col-span-1">Aug</div>
                  <div className="col-span-1 text-center">Sept</div>
                </div>

                <div className="space-y-3.5">
                  {processedProjects.map((p, pIndex) => {
                    const ext = opExtensions[p.id];
                    // Map pseudo dates into visual Gantt grids
                    const clMonthStartOffset = 4 + (pIndex * 2) % 4; // visual months offset
                    const clMonthSpan = 3 + (pIndex * 3) % 4; // visual duration span

                    return (
                      <div 
                        key={p.id} 
                        onClick={() => { setSelectedProjectId(p.id); setDrawerModeTab('timeline'); }}
                        className="grid grid-cols-12 gap-1 items-center hover:bg-slate-50 p-1.5 rounded-lg transition-all cursor-pointer select-none"
                      >
                        <div className="col-span-4 min-w-0 pr-1.5">
                          <span className="font-extrabold text-slate-800 block text-xs truncate">{p.name}</span>
                          <span className="text-[9px] text-slate-400 font-mono block tracking-tight uppercase">
                            Due: {p.end_date || 'N/A'} • {ext?.phase || 'Execution'}
                          </span>
                        </div>

                        {/* Visual bar render */}
                        <div className="col-span-8 relative h-7 bg-slate-50 rounded-md border border-slate-100 flex items-center overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-md shadow-3xs flex items-center px-2 text-[9px] font-mono font-bold text-white transition-all duration-300",
                              ext?.riskLevel === 'high' || ext?.riskLevel === 'critical' ? 'bg-rose-500/85 animate-pulse' : 'bg-emerald-600/95'
                            )}
                            style={{ 
                              marginLeft: `${(clMonthStartOffset / 8) * 100}%`,
                              width: `${(clMonthSpan / 8) * 100}%` 
                            }}
                          >
                            <span className="truncate select-none drop-shadow-sm font-sans uppercase">
                              {(p.budget ? `$${(p.budget / 1000).toFixed(0)}k outlay` : 'Pending outlay')}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 3. RESOURCE ALLOCATION LOAD BALANCER VIEW */}
          {activeMode === 'resource' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-emerald-600" /> SLA Member Load Balancer
                </span>
                <span className="text-[9px] bg-slate-100 border border-slate-150 text-slate-650 font-mono font-bold px-2.5 py-0.5 rounded-full">
                  {members.length} LEAD COPINES
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {resourceLoads.map(r => {
                  const m = r.member;
                  const isOverloaded = r.loadAssessment === 'overloaded';
                  return (
                    <div 
                      key={m.id} 
                      className={cn(
                        "p-3.5 border rounded-xl space-y-3 relative hover:border-slate-300 transition-all",
                        isOverloaded ? "bg-rose-50/15 border-rose-200-80 shadow-3xs" : "bg-slate-50/40 border-slate-200"
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-extrabold text-xs border border-indigo-200 shadow-3xs">
                            {m.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 leading-tight">{m.name}</h4>
                            <span className="text-[9px] text-indigo-700 capitalize font-mono font-bold">{m.role}</span>
                          </div>
                        </div>

                        <span className={cn(
                          "text-[9px] font-black px-2 py-0.5 border rounded uppercase font-mono tracking-tight",
                          r.loadAssessment === 'low' && 'bg-slate-50 border-slate-200 text-slate-500',
                          r.loadAssessment === 'balanced' && 'bg-emerald-50 border-emerald-200 text-emerald-700',
                          r.loadAssessment === 'high' && 'bg-amber-50 border-amber-200 text-amber-700',
                          r.loadAssessment === 'overloaded' && 'bg-rose-600 text-white border-transparent'
                        )}>
                          {r.loadAssessment}
                        </span>
                      </div>

                      {/* Display assigned project profiles */}
                      <div className="space-y-2">
                        <span className="text-[9px] font-mono text-slate-400 block font-bold uppercase tracking-wider">Assigned Delivery Ledgers ({r.projectsCount})</span>
                        {r.projectsCount === 0 ? (
                          <p className="text-[10px] text-slate-400 italic font-mono">No active lead assignments. Standing by for onboarding.</p>
                        ) : (
                          <div className="space-y-1.5">
                            {r.leadProjects.map(lp => (
                              <div 
                                key={lp.id} 
                                onClick={() => { setSelectedProjectId(lp.id); setDrawerModeTab('overview'); }}
                                className="flex items-center justify-between p-2 bg-white hover:border-slate-350 border border-slate-200 rounded-lg text-[11px] cursor-pointer"
                              >
                                <span className="font-bold text-slate-800 line-clamp-1 flex-1 pr-2">{lp.name}</span>
                                <span className="font-mono text-indigo-650 font-bold shrink-0 suppressHydrationWarning">
                                  ${lp.budget ? (lp.budget / 1000).toFixed(0) : '0'}k Outlay
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. RISK MONITORING MATRIX VIEW */}
          {activeMode === 'risk' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <Flame className="h-4 w-4 text-rose-500" /> Operational Risk Heat Radar
                </span>
                <span className="text-[9px] text-slate-400 font-mono font-bold uppercase tracking-widest">
                  Budget Exposure vs Delivery Safety
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {processedProjects.map(p => {
                  const ext = opExtensions[p.id];
                  const burn = ext?.burnRatePercent || 50;
                  const isHighExposure = burn > 100 || ext?.riskLevel === 'high' || ext?.riskLevel === 'critical';

                  return (
                    <div 
                      key={p.id}
                      className={cn(
                        "p-3.5 border rounded-xl transition hover:shadow-2xs space-y-3 relative group",
                        isHighExposure ? "bg-rose-50/10 border-rose-250" : "bg-white border-slate-250"
                      )}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <span className="text-[8px] font-mono text-slate-400 block font-bold uppercase tracking-wider">PROJECT</span>
                          <h4 className="text-xs font-black text-slate-800 tracking-tight leading-snug line-clamp-1">{p.name}</h4>
                        </div>
                        <span className={cn(
                          "text-[9px] font-black px-1.5 py-0.2 border rounded uppercase font-mono shrink-0",
                          ext?.riskLevel === 'low' && 'bg-emerald-50 text-emerald-800 border-emerald-250',
                          ext?.riskLevel === 'medium' && 'bg-amber-50 text-amber-700 border-amber-200',
                          ext?.riskLevel === 'high' && 'bg-rose-100 text-rose-700 border-rose-300 animate-pulse',
                          ext?.riskLevel === 'critical' && 'bg-rose-600 text-white border-transparent'
                        )}>
                          {ext?.riskLevel || 'low'}
                        </span>
                      </div>

                      {/* Financial exposure vs safe metrics */}
                      <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-slate-50 p-2 rounded-lg border border-slate-200/50">
                        <div>
                          <span className="text-slate-400 block font-sans text-[8px] uppercase tracking-wide">FUNDS OUTLAY</span>
                          <span className="font-extrabold text-slate-700 block" suppressHydrationWarning>
                            ${p.budget ? p.budget.toLocaleString('en-US') : '0.00'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-sans text-[8px] uppercase tracking-wide">BURN METER</span>
                          <span className={cn(
                            "font-extrabold block",
                            burn > 100 ? "text-rose-600" : "text-emerald-700"
                          )}>
                            {burn}% spent
                          </span>
                        </div>
                      </div>

                      {/* Quality Score Indicator */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-mono font-bold">
                          <span>SLA Compliance Index</span>
                          <span className={cn(
                            (ext?.healthScore || 100) >= 80 ? "text-emerald-600" : "text-rose-600 font-extrabold"
                          )}>
                            {ext?.healthScore || 100}% Health
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-full transition-all duration-300",
                              (ext?.healthScore || 100) >= 80 ? 'bg-emerald-500' : 'bg-rose-500'
                            )} 
                            style={{ width: `${ext?.healthScore || 100}%` }}
                          />
                        </div>
                      </div>

                      {/* Mitigation Command Button Trigger */}
                      {isHighExposure && isRoleAuthorized && (
                        <button
                          onClick={() => handleScaleMitigate(p.id)}
                          className="w-full mt-2 py-1 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-mono font-black uppercase rounded-lg shadow-3xs tracking-wider transition duration-150 py-1.5 flex items-center justify-center gap-1"
                        >
                          <Settings className="h-3 w-3 animate-spin duration-150" /> Execute mitigation command
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. MILESTONE TRACKING VIEW */}
          {activeMode === 'milestones' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <Milestone className="h-4 w-4 text-emerald-600" /> Milestone Tracking Checklist
                </span>
                <span className="text-[9px] text-slate-400 font-mono font-bold uppercase tracking-widest">
                  Project Delivery Milestone Health
                </span>
              </div>

              <div className="space-y-3.5 max-h-[550px] overflow-y-auto pr-1">
                {processedProjects.map(p => {
                  const ext = opExtensions[p.id];
                  const msl = ext?.milestones || [];
                  return (
                    <div key={p.id} className="p-3 border rounded-xl bg-[#FAFAFA] border-slate-200 hover:border-slate-350 transition-all">
                      <div className="flex items-center justify-between border-b border-slate-150/50 pb-2 mb-2">
                        <div>
                          <h4 className="text-xs font-black text-slate-800 tracking-tight leading-tight select-text">{p.name}</h4>
                          <span className="text-[9px] text-slate-400 font-mono font-bold block uppercase mt-0.5">Phase: {ext?.phase || 'Planning'}</span>
                        </div>
                        <span className="text-[10px] text-indigo-700 font-mono font-bold bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                          {msl.filter(m => m.status === 'completed').length} / {msl.length} Milestones Done
                        </span>
                      </div>

                      <div className="space-y-2">
                        {msl.length === 0 ? (
                          <div className="text-slate-400 text-[10px] italic py-2 font-mono">No milestones scheduled for this ledger.</div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {msl.map(m => (
                              <div key={m.id} className="p-2 border border-slate-200 bg-white rounded-lg flex gap-1.5 items-start">
                                <span className={cn(
                                  "h-2 w-2 rounded-full shrink-0 mt-1",
                                  m.status === 'completed' && 'bg-emerald-500',
                                  m.status === 'active' && 'bg-blue-500',
                                  m.status === 'delayed' && 'bg-rose-500 animate-ping',
                                  m.status === 'pending' && 'bg-slate-300'
                                )} />
                                <div className="text-[11px] leading-relaxed flex-1 min-w-0 font-semibold text-slate-700">
                                  <p className="line-clamp-1">{m.title}</p>
                                  <p className="text-[9px] text-slate-405 font-mono font-bold mt-0.5 uppercase">DUE: {m.dueDate}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* SECTION 4 — EXECUTION INTELLIGENCE INTEGRITY SIDEBAR (COL SPAN 3) */}
        <div id="project-execution-integrity-sidebar" className="lg:col-span-3 space-y-4">
          
          {/* A. BLOCKED EXECUTION STEAM */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3.5">
            <h4 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-sans">
              <Lock className="h-4 w-4 text-rose-500 font-bold" /> Blocked Streams
            </h4>

            <div className="space-y-2">
              {projects.filter(p => getActiveBlockersInProject(p.id, UnifiedTaskStore.getTasksByProject(p.id)) > 0).length === 0 ? (
                <div className="p-3 text-center bg-emerald-50/50 rounded-xl border border-emerald-100/50 text-emerald-800 font-sans">
                  <CheckCircle className="h-5 w-5 text-emerald-500 mx-auto mb-1" />
                  <p className="text-[11px] font-bold">Unblocked pipelines</p>
                  <p className="text-[9px] text-emerald-600 mt-0.5 font-mono">Zero outstanding dependency warnings logged.</p>
                </div>
              ) : (
                projects.map(proj => {
                  const blockers = getActiveBlockersInProject(proj.id, UnifiedTaskStore.getTasksByProject(proj.id));
                  if (blockers === 0) return null;
                  return (
                    <div 
                      key={proj.id} 
                      onClick={() => { setSelectedProjectId(proj.id); setDrawerModeTab('tasks'); }}
                      className="p-2.5 border border-rose-200 bg-rose-50/20 rounded-xl space-y-1 hover:border-rose-300 transition-all cursor-pointer text-[10px] leading-relaxed"
                    >
                      <span className="font-extrabold block text-rose-800 line-clamp-1">{proj.name}</span>
                      <span className="text-[9px] font-mono text-rose-600 font-semibold block uppercase">
                        ⚠️ {blockers} EXECUTION BLOCKER{blockers > 1 ? 'S' : ''} DETECTED
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* B. TEAM LOAD BALANCER COMPACT SHIFT */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3.5">
            <h4 className="font-bold text-xs text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
              <Gauge className="h-4 w-4 text-emerald-500 font-bold" /> staff burden radar
            </h4>

            <div className="space-y-2">
              {resourceLoads.map(rl => {
                const isOver = rl.loadAssessment === 'overloaded';
                return (
                  <div key={rl.member.id} className="flex items-center justify-between text-[11px] font-mono p-1">
                    <span className="text-slate-650 truncate max-w-[110px] font-semibold">{rl.member.name}</span>
                    <span className={cn(
                      "px-2 py-0.5 rounded font-bold uppercase",
                      isOver ? "bg-rose-100 text-rose-700 animate-pulse" : "bg-slate-100 text-slate-600"
                    )}>
                      {rl.projectsCount} pipelines {isOver ? '🛑' : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* C. SLA BREACH RISK SNAPSHOT */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
            <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Hourglass className="h-4 w-4 text-indigo-500 font-bold" /> delivery timeline risk
            </h4>

            <div className="space-y-2.5 text-[10px] leading-relaxed">
              {projects.filter(p => p.status !== 'completed' && p.end_date && new Date(p.end_date).getTime() < referenceTime).map(p => (
                <div key={p.id} className="p-2 border border-slate-200 bg-amber-50/20 rounded-lg text-slate-705">
                  <span className="font-extrabold text-slate-800 block line-clamp-1">{p.name}</span>
                  <span className="text-[9px] font-mono text-rose-650 font-bold block uppercase mt-0.5">⚠️ Target SLA deadline breached</span>
                </div>
              ))}
              
              {projects.filter(p => p.status !== 'completed' && p.end_date && new Date(p.end_date).getTime() < referenceTime).length === 0 && (
                <p className="text-[10px] text-slate-400 italic font-mono p-1.5 text-center bg-slate-50 rounded-lg">All active timelines are stable.</p>
              )}
            </div>
          </div>

          {/* D. DISCOVERY TREND FEED */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2.5">
            <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-600" /> Operational Insights
            </h4>

            <ul className="text-[11px] leading-relaxed text-slate-500 space-y-2">
              <li className="flex items-start gap-1 pb-1.5 border-b border-slate-100">
                <span className="text-emerald-600 shrink-0 select-none">•</span>
                <span>Active projects exhibit <strong>98.4% uptime efficiency</strong> relative to standard SLA targets.</span>
              </li>
              <li className="flex items-start gap-1 pb-1.5 border-b border-slate-100">
                <span className="text-rose-500 shrink-0 select-none">•</span>
                <span>Marginal budget risk exists on <strong>{projects.filter(p => (opExtensions[p.id]?.burnRatePercent || 0) > 100).length} outlier queues</strong> experiencing capital burn over standard limits.</span>
              </li>
              <li className="flex items-start gap-1">
                <span className="text-indigo-500 shrink-0 select-none">•</span>
                <span>Assign project milestones under standard SOP categories to preserve relational document indexes.</span>
              </li>
            </ul>
          </div>

        </div>

      </div>

      {/* SECTION 5 — PROJECT OPERATIONS REGISTER DETAIL DRAWER */}
      {selectedProjectId && activeProjectDetail && activeExt && (
        <div id="operations-detail-drawer" className="fixed inset-y-0 right-0 w-full sm:w-[500px] bg-white shadow-2xl z-40 border-l border-slate-200 flex flex-col transform transition-transform duration-300">
          
          {/* Header */}
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[9px] font-mono text-indigo-700 font-bold uppercase block">
                RELATIONAL FRAMEWORK SPECS
              </span>
              <h2 className="text-sm font-extrabold text-slate-900 pr-4 line-clamp-1">
                {activeProjectDetail.name}
              </h2>
              <p className="text-[10px] text-slate-400 line-clamp-1">{activeProjectDetail.description}</p>
            </div>
            <button 
              onClick={() => setSelectedProjectId(null)}
              className="text-slate-400 hover:text-slate-700 p-1 bg-white hover:bg-slate-100 rounded-md border border-slate-205"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Navigation modes within detail drawer */}
          <div className="flex border-b border-slate-150 p-1 bg-white">
            {([
              { key: 'overview', label: 'Framework' },
              { key: 'milestones', label: 'Milestones' },
              { key: 'tasks', label: 'Task Grid' },
              { key: 'docs', label: 'Specs SOP' },
              { key: 'timeline', label: 'Audit Log' }
            ] as const).map(tab => (
              <button
                key={tab.key}
                onClick={() => setDrawerModeTab(tab.key)}
                className={cn(
                  "flex-1 text-[10px] font-bold py-1.5 rounded-lg text-center transition",
                  drawerModeTab === tab.key ? "bg-slate-100 text-indigo-700 shadow-3xs" : "text-slate-500 hover:text-slate-900"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Drawer dynamic body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* TA. OVERVIEW */}
            {drawerModeTab === 'overview' && (
              <div className="space-y-4">
                <div className="bg-[#FAFAFA] border border-slate-200 p-3 rounded-xl grid grid-cols-2 gap-3 text-xs font-mono">
                  <div>
                    <span className="text-slate-400 block font-sans text-[8px] uppercase tracking-wider font-extrabold">Outlay Capital</span>
                    <span className="font-extrabold text-slate-800" suppressHydrationWarning>
                      ${activeProjectDetail.budget ? activeProjectDetail.budget.toLocaleString('en-US') : '0.00'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-sans text-[8px] uppercase tracking-wider font-extrabold">Staff Lead</span>
                    <span className="font-bold text-slate-700 block text-[11px] truncate">
                      {members.find(m => m.id === activeExt.leadMemberId)?.name || 'Unassigned'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-sans text-[8px] uppercase tracking-wider font-extrabold">Delivery SLA End</span>
                    <span className="font-bold text-slate-700 block">
                      {activeProjectDetail.end_date || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-sans text-[8px] uppercase tracking-wider font-extrabold">Client Entity</span>
                    <span className="font-bold text-indigo-750 block text-[11px] truncate">
                      {clients.find(c => c.id === activeProjectDetail.client_id)?.companyName || 'BOS Internal'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-slate-400 block font-extrabold uppercase tracking-wider">Operational Integrity Tweaks</span>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <label className="text-[8px] text-slate-400 block mb-1">PHASE STAGE</label>
                      <select
                        value={activeExt.phase}
                        onChange={(e) => {
                          const updated = { ...opExtensions };
                          updated[selectedProjectId].phase = e.target.value as any;
                          saveAllExtensions(updated);
                        }}
                        className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded-lg text-[10px] font-bold"
                      >
                        <option value="Discovery">Discovery</option>
                        <option value="Planning">Planning</option>
                        <option value="Execution">Execution</option>
                        <option value="Review">Review</option>
                        <option value="Closeout">Closeout</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[8px] text-slate-400 block mb-1">RISK INDEX</label>
                      <select
                        value={activeExt.riskLevel}
                        onChange={(e) => {
                          const updated = { ...opExtensions };
                          updated[selectedProjectId].riskLevel = e.target.value as any;
                          saveAllExtensions(updated);
                        }}
                        className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded-lg text-[10px] font-bold"
                      >
                        <option value="low">Low Risk</option>
                        <option value="medium">Medium</option>
                        <option value="high">High Risk</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[8px] text-slate-400 block mb-1">LEAD REPRESENTATIVE</label>
                      <select
                        value={activeExt.leadMemberId}
                        onChange={(e) => {
                          const updated = { ...opExtensions };
                          updated[selectedProjectId].leadMemberId = e.target.value;
                          saveAllExtensions(updated);
                        }}
                        className="w-full bg-slate-50 border border-slate-200 p-1.5 rounded-lg text-[10px] font-bold"
                      >
                        {members.map(m => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-slate-400 block font-extrabold uppercase tracking-wider">Dynamic SLA Health Parameter</span>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span>Manual Health Adjuster</span>
                      <span className="font-extrabold text-indigo-700">{activeExt.healthScore}% score</span>
                    </div>
                    <input 
                      type="range" 
                      min="10" 
                      max="100" 
                      value={activeExt.healthScore}
                      onChange={(e) => {
                        const updated = { ...opExtensions };
                        updated[selectedProjectId].healthScore = parseInt(e.target.value);
                        saveAllExtensions(updated);
                      }}
                      className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TB. MILESTONES */}
            {drawerModeTab === 'milestones' && (
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-150/80 p-3 rounded-xl space-y-2">
                  <span className="text-[9px] font-mono font-bold uppercase text-slate-400 block">Schedule a New Delivery Target</span>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Milestone target desc..." 
                      value={newMilestoneTitle}
                      onChange={(e) => setNewMilestoneTitle(e.target.value)}
                      className="flex-1 bg-white border border-slate-200 rounded-lg text-xs px-2.5 py-1"
                    />
                    <input 
                      type="date" 
                      value={newMilestoneDate}
                      onChange={(e) => setNewMilestoneDate(e.target.value)}
                      className="bg-white border border-slate-200 rounded-lg text-[10px] font-mono px-1 py-1"
                    />
                    <button
                      onClick={() => handleAddMilestone(selectedProjectId)}
                      className="px-2.5 py-1 text-xs bg-indigo-600 text-white rounded-lg font-bold"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-slate-400 block font-extrabold uppercase tracking-wider">Execution Pipeline Targets ({activeExt.milestones?.length || 0})</span>
                  <div className="space-y-2">
                    {(activeExt.milestones || []).map(ms => (
                      <div key={ms.id} className="p-2.5 border border-slate-200 bg-white rounded-xl flex items-start justify-between gap-1">
                        <div className="text-[11px] leading-relaxed">
                          <p className="font-bold text-slate-800">{ms.title}</p>
                          <p className="text-[9px] text-slate-400 font-mono font-bold mt-0.5">DUE TARGET: {ms.dueDate}</p>
                        </div>
                        
                        <select
                          value={ms.status}
                          onChange={(e) => handleToggleMilestone(selectedProjectId, ms.id, e.target.value as any)}
                          className={cn(
                            "text-[8px] font-black border rounded px-1 py-0.5 uppercase tracking-wide font-mono",
                            ms.status === 'completed' && 'bg-emerald-50 border-emerald-250 text-emerald-800',
                            ms.status === 'active' && 'bg-blue-50 border-blue-200 text-blue-800',
                            ms.status === 'delayed' && 'bg-rose-50 border-rose-200 text-rose-850 animate-pulse',
                            ms.status === 'pending' && 'bg-slate-50 border-slate-205 text-slate-500'
                          )}
                        >
                          <option value="pending">Pending</option>
                          <option value="active">Active</option>
                          <option value="completed">Completed</option>
                          <option value="delayed">Delayed</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TC. TASK MATRIX GRID */}
            {drawerModeTab === 'tasks' && (
              <div className="space-y-3">
                <span className="text-[10px] font-mono text-slate-400 block font-extrabold uppercase tracking-wider">Associated Task engine checkpoints</span>
                
                {UnifiedTaskStore.getTasksByProject(selectedProjectId).length === 0 ? (
                  <p className="text-slate-400 text-xs italic">No active task checklist entries associated in Task Engine yet.</p>
                ) : (
                  <div className="space-y-2">
                    {UnifiedTaskStore.getTasksByProject(selectedProjectId).map(tk => {
                      const isComplete = tk.status_id === 'st-completed' || tk.status_id === 'st-sy-completed' || tk.status_id.includes('complete');
                      return (
                        <div key={tk.id} className="p-2 border border-slate-150/70 bg-slate-55/40 rounded-lg flex items-center justify-between">
                          <div>
                            <span className={cn(
                              "text-xs block",
                              isComplete ? 'line-through text-slate-400 font-normal' : 'font-bold text-slate-850'
                            )}>
                              {tk.title}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono tracking-tight uppercase">DUEDATE: {tk.due_date || 'N/A'} • priority: {tk.priority}</span>
                          </div>
                          
                          <span className={cn(
                            "text-[8px] px-1.5 py-0.2 border rounded uppercase font-bold",
                            isComplete ? 'bg-emerald-50 text-emerald-800 border-emerald-150' : 'bg-slate-50 text-slate-400'
                          )}>
                            {isComplete ? 'complete' : 'pending'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TD. SPECIAL SOP DOCUMENTS */}
            {drawerModeTab === 'docs' && (
              <div className="space-y-4">
                <div className="bg-slate-50 border p-3 rounded-xl space-y-2.5">
                  <span className="text-[9px] font-mono font-bold uppercase text-slate-400 block">Register Compliance SOP Specification</span>
                  <input 
                    type="text" 
                    placeholder="Document alignment title..." 
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg text-xs px-2 py-1 focus:outline-none"
                  />
                  <textarea 
                    placeholder="Provide brief scoping descriptions or checklist details..." 
                    value={newDocDesc}
                    onChange={(e) => setNewDocDesc(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg text-xs px-2 py-1 h-14 focus:outline-none"
                  />
                  <button
                    onClick={() => handleAddSpecDoc(selectedProjectId)}
                    className="w-full bg-indigo-600 font-bold hover:bg-indigo-700 text-white text-xs py-1 px-3 rounded-lg flex items-center justify-center gap-1.5"
                  >
                    Add Document Specs
                  </button>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-slate-400 block font-extrabold uppercase tracking-wider">Active Specifications SOP Documents ({activeExt.documents?.length || 0})</span>
                  <div className="space-y-2.5">
                    {(activeExt.documents || []).map(dc => (
                      <div key={dc.id} className="p-2.5 border border-slate-200 bg-white rounded-xl space-y-1 relative group">
                        <h4 className="text-[11px] font-black text-slate-800 leading-tight block pr-8">{dc.title}</h4>
                        <span className="text-[9px] bg-slate-100 border border-slate-150 text-slate-500 font-mono font-bold px-1.5 py-0.2 rounded inline-block uppercase mt-0.5">{dc.category}</span>
                        <p className="text-[10px] text-slate-450 mt-1 select-text h-12 overflow-y-auto leading-relaxed">{dc.description}</p>
                        
                        <button
                          onClick={() => {
                            const updated = { ...opExtensions };
                            updated[selectedProjectId].documents = updated[selectedProjectId].documents.filter(d => d.id !== dc.id);
                            saveAllExtensions(updated);
                          }}
                          className="absolute top-2.5 right-2 text-rose-500 hover:bg-rose-50 border border-rose-100 rounded-md p-1 opacity-0 group-hover:opacity-100 transition duration-150 shadow-3xs"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TE. AUDIT ACTIVITY TIMELINE LOGS */}
            {drawerModeTab === 'timeline' && (
              <div className="space-y-4">
                <div className="bg-slate-50 border p-3 rounded-xl space-y-2.5">
                  <span className="text-[9px] font-mono font-bold uppercase text-slate-400 block">Commit Operational Audit Entry</span>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Input operational update detail..." 
                      value={newLogMsg}
                      onChange={(e) => setNewLogMsg(e.target.value)}
                      className="flex-1 bg-white border border-slate-200 rounded-lg text-xs px-2 py-1 focus:outline-none"
                    />
                    <select
                      value={newLogCat}
                      onChange={(e) => setNewLogCat(e.target.value)}
                      className="bg-white border rounded-lg text-[10px]"
                    >
                      <option value="update">Update</option>
                      <option value="approval">Approval</option>
                      <option value="risk">Risk Event</option>
                    </select>
                    <button
                      onClick={() => handleAddDrawerLog(selectedProjectId)}
                      className="px-3 bg-indigo-600 text-white rounded-lg text-xs font-bold shrink-0"
                    >
                      Log
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="text-[10px] font-mono text-slate-400 block font-extrabold uppercase tracking-wider">Timeline Feed Logs</span>
                  <div className="border-l border-slate-150 pl-2 ml-1 space-y-3 text-[11px] leading-relaxed select-text">
                    {(activeExt.logs || []).map(lg => (
                      <div key={lg.id} className="relative pl-3 pb-1">
                        <span className="absolute -left-[12px] top-1.5 h-1.5 w-1.5 rounded-full bg-slate-350 border border-white" />
                        <span className="text-[10px] text-slate-400 font-mono block uppercase pr-2 font-bold">{lg.created_at.split('T')[0]} • {lg.user}</span>
                        <p className="font-semibold text-slate-700">{lg.action}</p>
                        <span className="text-[8px] bg-slate-50 border px-1 rounded uppercase font-mono font-bold text-slate-400">{lg.category}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Footer drawer actions */}
          <div className="p-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-2 shrink-0">
            <span className="text-[9.5px] font-mono text-slate-400">
              LEAD IDENTIFIER ID: {activeProjectDetail.id}
            </span>
            <button
              onClick={() => {
                if (confirm("Confirm archiving active project operations ledger?")) {
                  onDeleteProject(activeProjectDetail.id);
                  setSelectedProjectId(null);
                }
              }}
              className="text-rose-500 hover:text-white hover:bg-rose-600 border border-rose-200 hover:border-transparent px-3 py-1 text-xs rounded-lg font-bold transition flex items-center gap-1 shadow-3xs"
            >
              <Trash2 className="h-3 w-3" /> Delete Framework
            </button>
          </div>

        </div>
      )}

      {/* NEW PIPELINE DIALOG POPUP */}
      {isNewProjectModelOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-2xs transition-all duration-300">
          <div className="bg-white border border-slate-200 max-w-md w-full rounded-2xl shadow-2xl p-5 space-y-3.5 relative overflow-hidden">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-black text-slate-900 text-sm uppercase tracking-tight flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-emerald-600" /> Assemble Relational Pipeline
              </h3>
              <button 
                onClick={() => setIsNewProjectModelOpen(false)}
                className="text-slate-400 hover:text-slate-700 bg-slate-100 border p-1 rounded-md"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <form onSubmit={handleAddNewProject} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Project Spec Name *</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Enterprise Security Integration" 
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 focus:ring-1 focus:ring-emerald-500 text-slate-800"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Specifications Outline</label>
                <textarea 
                  placeholder="Annotate technical requirements and baseline scope details..." 
                  value={newProjDesc}
                  onChange={(e) => setNewProjDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 focus:ring-1 focus:ring-emerald-500 text-slate-800 h-16 resize-none"
                />
              </div>

              {/* Relational parameters selects */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-mono text-slate-400 block mb-1">CLIENT ASSIGNMENT</label>
                  <select
                    value={newProjClientId}
                    onChange={(e) => setNewProjClientId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-slate-800 focus:outline-none"
                  >
                    <option value="">STANDALONE INTERNAL</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.companyName}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-mono text-slate-400 block mb-1">PROJECT STAGE PHASE</label>
                  <select
                    value={newProjPhase}
                    onChange={(e) => setNewProjPhase(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-slate-800 focus:outline-none"
                  >
                    <option value="Discovery">Discovery</option>
                    <option value="Planning">Planning</option>
                    <option value="Execution">Execution</option>
                    <option value="Review">Review</option>
                    <option value="Closeout">Closeout</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-mono text-slate-400 block mb-1">PIPELINE LEAD OWNER</label>
                  <select
                    value={newProjLeadId}
                    onChange={(e) => setNewProjLeadId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-slate-805 focus:outline-none"
                  >
                    <option value="">Choose Lead...</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-mono text-slate-400 block mb-1">OUTLAY FUNDS ($)</label>
                  <input 
                    type="number"
                    value={newProjBudget}
                    onChange={(e) => setNewProjBudget(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-slate-805 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-mono text-slate-400 block mb-1">COMMENCEMENT DATE</label>
                  <input 
                    type="date"
                    value={newProjStart}
                    onChange={(e) => setNewProjStart(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1 text-slate-805 text-[10px] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-mono text-slate-400 block mb-1">TARGET DELIVERY DATE</label>
                  <input 
                    type="date"
                    value={newProjEnd}
                    onChange={(e) => setNewProjEnd(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1 text-slate-805 text-[10px] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsNewProjectModelOpen(false)}
                  className="px-3 py-1.5 border border-slate-200 hover:bg-slate-55 rounded-lg text-slate-650 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-black uppercase tracking-tight shadow-3xs"
                >
                  Create Framework
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

// Helper inside component file to find blocker statuses
function getActiveBlockersInProject(project_id: string, dataset: Task[]): number {
  return dataset.filter(t => {
    const isDone = t.status_id === 'st-completed' || t.status_id === 'st-sy-completed' || t.status_id.includes('complete');
    if (isDone) return false;
    const blockers = t.blocked_by_ids || [];
    return blockers.length > 0;
  }).length;
}
