'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building, 
  Shield, 
  Users, 
  Settings2, 
  Activity, 
  Brain, 
  AlertTriangle, 
  CheckCircle, 
  Briefcase, 
  Sliders, 
  Zap, 
  Globe, 
  Clock, 
  UserX, 
  FolderLock, 
  FileCheck, 
  UserPlus, 
  Layout, 
  ArrowRight, 
  RefreshCw, 
  Search, 
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  Info,
  Calendar,
  Lock,
  Plus,
  Trash2,
  Database,
  ExternalLink,
  LockKeyhole
} from 'lucide-react';
import { Workspace, WorkspaceMember, Project, Task, ActivityLog, WorkspaceRole } from '../lib/types';
import { LuTrackDB, generateId } from '../lib/store';
import { cn } from '../lib/utils';

// Core Interfaces
interface Department {
  id: string;
  name: string;
  headId: string; // Member.id
  operationalUnit: string;
}

interface Team {
  id: string;
  departmentId: string;
  name: string;
  leadId: string; // Member.id
  workloadScore: number; // 1-100
  activeProjectsCount: number;
}

interface PermissionOverride {
  role: string;
  scope: 'workspace' | 'project' | 'crm' | 'knowledge' | 'financial' | 'workflow';
  enabled: boolean;
}

interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  category: 'security' | 'role_change' | 'permission' | 'system' | 'organization';
  severity: 'info' | 'warning' | 'critical';
}

interface WorkspaceOperationsCenterProps {
  activeWorkspace: Workspace;
  currentMember: WorkspaceMember;
  allMembers: WorkspaceMember[];
  projects: Project[];
  tasks: Task[];
  onRefresh: () => void;
}

export const WorkspaceOperationsCenter: React.FC<WorkspaceOperationsCenterProps> = ({
  activeWorkspace,
  currentMember,
  allMembers,
  projects,
  tasks,
  onRefresh
}) => {
  // --- Persistent State Hooks ---
  const [departments, setDepartments] = useState<Department[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [permissionOverrides, setPermissionOverrides] = useState<PermissionOverride[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);
  
  // UI Panels/Views
  const [activeTab, setActiveTab] = useState<'explorer' | 'members' | 'rbac' | 'intelligence' | 'config' | 'audit'>('explorer');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('all');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('all');
  
  // Expansion state for organizational tree explorer
  const [expandedDepts, setExpandedDepts] = useState<Record<string, boolean>>({});
  
  // Detail Drawers
  const [drawerType, setDrawerType] = useState<'member' | 'team' | 'department' | 'role' | 'permission' | null>(null);
  const [selectedDrawerEntityId, setSelectedDrawerEntityId] = useState<string | null>(null);

  // Configuration settings state
  const [workspaceBrandingName, setWorkspaceBrandingName] = useState(activeWorkspace.name);
  const [workspaceDesc, setWorkspaceDesc] = useState(activeWorkspace.description);
  const [primaryBrandColor, setPrimaryBrandColor] = useState('#4f46e5');
  const [systemAlertRetentionWeeks, setSystemAlertRetentionWeeks] = useState(12);
  const [approvalChainsRequired, setApprovalChainsRequired] = useState(true);
  const [aiAutoAssistance, setAiAutoAssistance] = useState(true);
  const [archivePolicyMonths, setArchivePolicyMonths] = useState(6);
  
  // Modals
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>('member');
  const [inviteDept, setInviteDept] = useState('Engineering');

  const [isCreateTeamModalOpen, setIsCreateTeamModalOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDept, setNewTeamDept] = useState('');
  const [newTeamLead, setNewTeamLead] = useState('');

  const [isCreateDeptModalOpen, setIsCreateDeptModalOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptHead, setNewDeptHead] = useState('');
  const [newDeptUnit, setNewDeptUnit] = useState('Corporate Operations');

  // AI Governance scanning states
  const [aiScanLoading, setAiScanLoading] = useState(false);
  const [aiScanResult, setAiScanResult] = useState<string | null>(null);

  // Filtered members selector
  const workspaceMembers = useMemo(() => {
    return allMembers.filter(m => m.workspace_id === activeWorkspace.id);
  }, [allMembers, activeWorkspace.id]);

  // Load persistence configurations or bootstrap defaults
  useEffect(() => {
    const wsId = activeWorkspace.id;
    const timer = setTimeout(() => {
      // 1. Departments default bootstrap
      const savedDepts = localStorage.getItem(`woc_depts_${wsId}`);
      if (savedDepts) {
        setDepartments(JSON.parse(savedDepts));
      } else {
        const defaultDepts: Department[] = [
          { id: `dept-eng-${wsId}`, name: 'Engineering & Construction', headId: workspaceMembers[0]?.id || 'mem-dang', operationalUnit: 'Field Operations' },
          { id: `dept-proc-${wsId}`, name: 'Procurement & Logistics', headId: workspaceMembers[1]?.id || 'mem-elena', operationalUnit: 'Supply Chain' },
          { id: `dept-sales-${wsId}`, name: 'Business Development', headId: workspaceMembers[2]?.id || 'mem-marcus', operationalUnit: 'Client Relations' },
          { id: `dept-fin-${wsId}`, name: 'Finance & Compliance', headId: workspaceMembers[0]?.id || 'mem-dang', operationalUnit: 'Corporate Treasury' }
        ];
        localStorage.setItem(`woc_depts_${wsId}`, JSON.stringify(defaultDepts));
        setDepartments(defaultDepts);
      }

      // 2. Teams default bootstrap
      const savedTeams = localStorage.getItem(`woc_teams_${wsId}`);
      if (savedTeams) {
        setTeams(JSON.parse(savedTeams));
      } else {
        const defaultTeams: Team[] = [
          { id: `team-micro-${wsId}`, departmentId: `dept-eng-${wsId}`, name: 'Microgrid Solar Squad', leadId: workspaceMembers[0]?.id || 'mem-dang', workloadScore: 78, activeProjectsCount: 1 },
          { id: `team-icuo-${wsId}`, departmentId: `dept-eng-${wsId}`, name: 'ICU Outfitting Ops', leadId: workspaceMembers[2]?.id || 'mem-marcus', workloadScore: 92, activeProjectsCount: 1 },
          { id: `team-bond-${wsId}`, departmentId: `dept-proc-${wsId}`, name: 'Vendor Auditing Team', leadId: workspaceMembers[1]?.id || 'mem-elena', workloadScore: 45, activeProjectsCount: 1 },
          { id: `team-rfp-${wsId}`, departmentId: `dept-sales-${wsId}`, name: 'Enterprise RFP Proposal Group', leadId: workspaceMembers[2]?.id || 'mem-marcus', workloadScore: 60, activeProjectsCount: 2 }
        ];
        localStorage.setItem(`woc_teams_${wsId}`, JSON.stringify(defaultTeams));
        setTeams(defaultTeams);
      }

      // 3. Permission overrides bootstrap
      const savedOverrides = localStorage.getItem(`woc_permissions_${wsId}`);
      if (savedOverrides) {
        setPermissionOverrides(JSON.parse(savedOverrides));
      } else {
        const defaultOverrides: PermissionOverride[] = [
          { role: 'owner', scope: 'workspace', enabled: true },
          { role: 'owner', scope: 'project', enabled: true },
          { role: 'owner', scope: 'crm', enabled: true },
          { role: 'owner', scope: 'knowledge', enabled: true },
          { role: 'owner', scope: 'financial', enabled: true },
          { role: 'owner', scope: 'workflow', enabled: true },

          { role: 'admin', scope: 'workspace', enabled: true },
          { role: 'admin', scope: 'project', enabled: true },
          { role: 'admin', scope: 'crm', enabled: true },
          { role: 'admin', scope: 'knowledge', enabled: true },
          { role: 'admin', scope: 'financial', enabled: false },
          { role: 'admin', scope: 'workflow', enabled: true },

          { role: 'manager', scope: 'workspace', enabled: false },
          { role: 'manager', scope: 'project', enabled: true },
          { role: 'manager', scope: 'crm', enabled: true },
          { role: 'manager', scope: 'knowledge', enabled: true },
          { role: 'manager', scope: 'financial', enabled: false },
          { role: 'manager', scope: 'workflow', enabled: false },

          { role: 'member', scope: 'workspace', enabled: false },
          { role: 'member', scope: 'project', enabled: true },
          { role: 'member', scope: 'crm', enabled: false },
          { role: 'member', scope: 'knowledge', enabled: true },
          { role: 'member', scope: 'financial', enabled: false },
          { role: 'member', scope: 'workflow', enabled: false },

          { role: 'guest', scope: 'workspace', enabled: false },
          { role: 'guest', scope: 'project', enabled: false },
          { role: 'guest', scope: 'crm', enabled: false },
          { role: 'guest', scope: 'knowledge', enabled: true },
          { role: 'guest', scope: 'financial', enabled: false },
          { role: 'guest', scope: 'workflow', enabled: false },
        ];
        localStorage.setItem(`woc_permissions_${wsId}`, JSON.stringify(defaultOverrides));
        setPermissionOverrides(defaultOverrides);
      }

      // 4. Audit events default bootstrap
      const savedAudits = localStorage.getItem(`woc_audits_${wsId}`);
      if (savedAudits) {
        setAuditEvents(JSON.parse(savedAudits));
      } else {
        const defaultAudits: AuditEvent[] = [
          { id: `aud-1`, timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), actor: 'System Auto-Guardian', action: 'Standard weekly RBAC security alignment verified', target: 'Governance Engine', category: 'security', severity: 'info' },
          { id: `aud-2`, timestamp: new Date(Date.now() - 3600000 * 12).toISOString(), actor: 'Elena Vance', action: 'Elevated client database visibility overrides for active projects', target: 'Project Routing Rule', category: 'permission', severity: 'warning' },
          { id: `aud-3`, timestamp: new Date(Date.now() - 3600000 * 3).toISOString(), actor: 'Dang Kiem', action: 'Initialized central Workspace Operations Center module', target: 'WOC Controller', category: 'system', severity: 'info' },
        ];
        localStorage.setItem(`woc_audits_${wsId}`, JSON.stringify(defaultAudits));
        setAuditEvents(defaultAudits);
      }

      // Expand engineering department by default
      setExpandedDepts({ [`dept-eng-${wsId}`]: true });

      // Synchronization of custom workspace branding fields
      setWorkspaceBrandingName(activeWorkspace.name);
      setWorkspaceDesc(activeWorkspace.description || '');
    }, 0);

    return () => clearTimeout(timer);
  }, [activeWorkspace.id, activeWorkspace.name, activeWorkspace.description, workspaceMembers]);

  // Save utility to localStorage with callback
  const saveDepts = (list: Department[]) => {
    localStorage.setItem(`woc_depts_${activeWorkspace.id}`, JSON.stringify(list));
    setDepartments(list);
  };

  const saveTeams = (list: Team[]) => {
    localStorage.setItem(`woc_teams_${activeWorkspace.id}`, JSON.stringify(list));
    setTeams(list);
  };

  const saveOverrides = (list: PermissionOverride[]) => {
    localStorage.setItem(`woc_permissions_${activeWorkspace.id}`, JSON.stringify(list));
    setPermissionOverrides(list);
  };

  const saveAudits = (list: AuditEvent[]) => {
    localStorage.setItem(`woc_audits_${activeWorkspace.id}`, JSON.stringify(list));
    setAuditEvents(list);
  };

  // Log WOC Audit Action
  const logAudit = (action: string, target: string, category: AuditEvent['category'], severity: AuditEvent['severity'] = 'info') => {
    const freshLog: AuditEvent = {
      id: `aud-${generateId()}`,
      timestamp: new Date().toISOString(),
      actor: currentMember?.name || 'Administrator',
      action,
      target,
      category,
      severity
    };
    const updated = [freshLog, ...auditEvents];
    saveAudits(updated);
    
    // Also push to LuTrackDB global activities
    LuTrackDB.logActivity(activeWorkspace.id, freshLog.actor, action, target, 'workspace');
  };

  // Toggle department expansion state
  const toggleDept = (deptId: string) => {
    setExpandedDepts(prev => ({ ...prev, [deptId]: !prev[deptId] }));
  };

  // Get active members inside a specific department / team (Simulation based on IDs/indexing)
  const getDeptHeadName = (headId: string) => {
    const m = workspaceMembers.find(mem => mem.id === headId);
    return m ? m.name : 'Unassigned Director';
  };

  const getTeamLeadName = (leadId: string) => {
    const m = workspaceMembers.find(mem => mem.id === leadId);
    return m ? m.name : 'Unassigned Squad Lead';
  };

  // --- COMPUTE INTELLIGENCE PARAMETERS (Real-time analytics computation) ---
  const operationalMetrics = useMemo(() => {
    const activeProjects = projects.filter(p => p.status === 'active' || p.status === 'planning');
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status_id.includes('completed')).length;
    
    // Core workspace health logic
    let score = 94; // Default starting health
    const overdueTasks = tasks.filter(t => t.due_date && new Date(t.due_date) < new Date() && !t.status_id.includes('completed'));
    score -= overdueTasks.length * 4;
    score -= teams.filter(t => t.workloadScore > 85).length * 5;
    const finalScore = Math.max(Math.min(score, 100), 40);

    const activeMemberCount = workspaceMembers.length;
    const overloadedTeamCount = teams.filter(t => t.workloadScore > 80).length;
    const knowledgeCoverage = 72; // Simulated enterprise SOP coverage rating %
    const gScore = activeWorkspace.id === 'ws-apex' ? 98 : 91; // Base governance health score
    
    return {
      activeMembersCount: activeMemberCount,
      activeProjectsCount: activeProjects.length,
      healthScore: finalScore,
      workloadAverage: Math.round(teams.reduce((acc, curr) => acc + curr.workloadScore, 0) / (teams.length || 1)),
      governanceScore: gScore,
      slaStatus: overdueTasks.length > 0 ? `${overdueTasks.length} Breach Alerts` : '100% On-Track',
      knowledgeRatio: `${knowledgeCoverage}% Scope`,
      aiUtilization: '84% Match',
      executionThroughput: totalTasks > 0 ? `${Math.round((completedTasks / totalTasks) * 100)}% Comp` : '100% Initialized',
      capacityUtilization: `${70 + Math.min(overloadedTeamCount * 8, 30)}% SLA`
    };
  }, [projects, tasks, teams, workspaceMembers, activeWorkspace.id]);

  // --- REALLOCATION DECISIONS / DRAWER CLICKS ---
  const handleOpenDrawer = (type: typeof drawerType, id: string) => {
    setDrawerType(type);
    setSelectedDrawerEntityId(id);
  };

  // Multi-Workspace comparative intelligence
  const allAvailableWorkspaces = LuTrackDB.getWorkspaces();

  // --- HANDLERS FOR QUICK ACTION FORM PROCEDURES ---
  const handleInviteMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail || !inviteName) return;

    const allGlobalMembers = LuTrackDB.getMembers();
    const newMemberId = `mem-${activeWorkspace.id}-${generateId()}`;
    const newMember: WorkspaceMember = {
      id: newMemberId,
      workspace_id: activeWorkspace.id,
      user_id: `user-${generateId()}`,
      name: inviteName,
      email: inviteEmail,
      role: inviteRole,
      avatar_url: `https://images.unsplash.com/photo-${['1534528741775-53994a69daeb', '1544005313-94ddf0286df2', '1506794778202-cad84cf45f1d', '1573496359142-b8d87734a5a2'][Math.floor(Math.random() * 4)]}?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80`
    };

    LuTrackDB.saveMembers([...allGlobalMembers, newMember]);
    logAudit(`Invited new operator & configured RBAC scope`, `${inviteName} as ${inviteRole.toUpperCase()} under ${inviteDept} Division`, 'organization', 'info');
    
    // Close modal & reset
    setIsInviteModalOpen(false);
    setInviteEmail('');
    setInviteName('');
    setInviteRole('member');
    onRefresh(); // Refresh parent view state
  };

  const handleCreateTeamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName || !newTeamDept) return;

    const newTeamItem: Team = {
      id: `team-${generateId()}`,
      departmentId: newTeamDept,
      name: newTeamName,
      leadId: newTeamLead || workspaceMembers[0]?.id || 'mem-dang',
      workloadScore: 50,
      activeProjectsCount: 0
    };

    const updated = [...teams, newTeamItem];
    saveTeams(updated);
    
    const dName = departments.find(d => d.id === newTeamDept)?.name || 'Operations';
    logAudit(`Assembled new enterprise functional unit`, `Squad: "${newTeamName}" mapping into ${dName}`, 'organization', 'info');

    setIsCreateTeamModalOpen(false);
    setNewTeamName('');
    setNewTeamLead('');
  };

  const handleCreateDeptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName) return;

    const newDeptItem: Department = {
      id: `dept-${generateId()}`,
      name: newDeptName,
      headId: newDeptHead || workspaceMembers[0]?.id || 'mem-dang',
      operationalUnit: newDeptUnit
    };

    const updated = [...departments, newDeptItem];
    saveDepts(updated);

    logAudit(`Provisioned structural department registry`, `Division: "${newDeptName}" supervised by director`, 'organization', 'info');

    setIsCreateDeptModalOpen(false);
    setNewDeptName('');
    setNewDeptHead('');
  };

  // Re-adjust member role interactively inside Operations grid
  const handleRoleReassign = (memberId: string, targetRole: WorkspaceRole) => {
    const list = LuTrackDB.getMembers();
    const updated = list.map(m => {
      if (m.id === memberId) {
        logAudit(`Reassigned security clearances for role hierarchy overrides`, `Transitioned ${m.name} to ${targetRole.toUpperCase()}`, 'role_change', 'warning');
        return { ...m, role: targetRole };
      }
      return m;
    });
    LuTrackDB.saveMembers(updated);
    onRefresh();
  };

  // Adjust permissions within Governance matrix interactively
  const handlePermissionToggle = (role: string, scope: PermissionOverride['scope']) => {
    const updated = permissionOverrides.map(override => {
      if (override.role === role && override.scope === scope) {
        const nextState = !override.enabled;
        logAudit(`Overrode default RBAC matrix authorization directive`, `Status of ${scope.toUpperCase()} limit for role ${role.toUpperCase()} configured to: ${nextState ? 'GRIP ENABLED' : 'RESTRICTED'}`, 'permission', 'warning');
        return { ...override, enabled: nextState };
      }
      return override;
    });
    saveOverrides(updated);
  };

  // Save Config overrides back into LuTrack Core Workspace State
  const handleSaveWorkspaceBranding = () => {
    const globalWorkspaces = LuTrackDB.getWorkspaces();
    const updated = globalWorkspaces.map(w => {
      if (w.id === activeWorkspace.id) {
        return {
          ...w,
          name: workspaceBrandingName,
          description: workspaceDesc,
          updated_at: new Date().toISOString()
        };
      }
      return w;
    });
    LuTrackDB.saveWorkspaces(updated);
    logAudit(`Updated workspace visual branding and operational configurations`, `Label: "${workspaceBrandingName}"`, 'system', 'info');
    onRefresh();
  };

  // Core Gemini API scanner invoking server action autonomously for Security & Reallocations
  const handleExecuteAIGovernanceScan = async () => {
    setAiScanLoading(true);
    setAiScanResult(null);

    try {
      // Craft deep semantic context with real layout metrics
      const activeProjectsInfo = projects.map(p => `- Project "${p.name}" (Client: ${p.client_id || 'Internal'}, Budget: $${p.budget || 'N/A'}, Status: ${p.status})`);
      const activeMembersInfo = workspaceMembers.map(m => `- Member ${m.name}, Role: ${m.role}, Tasks assigned: ${tasks.filter(t => t.assignee_ids.includes(m.id)).length}`);
      const auditTrailExcerpt = auditEvents.slice(0, 5).map(e => `[${e.category.toUpperCase()}] ${e.actor} logged "${e.action}" regarding ${e.target}`).join('\n');

      const securityPrompt = `Perform a comprehensive Workspace Governance, Team Capacity Allocations, and Architectural Risk assessment scan of our LuTrack Business Operating System (BOS) environment. This is an enterprise-level evaluation. Evaluate security, potential bottlenecks, and role compliance violations.
      
      #### Workspace Name: "${activeWorkspace.name}"
      #### Core Entities Under Management:
      - Total Active Operational Members: ${workspaceMembers.length}
      - Configured Structural Departments: ${departments.map(d => d.name).join(', ')}
      - Operational Squads: ${teams.map(t => `${t.name} (Load: ${t.workloadScore}%)`).join(', ')}
      
      #### Active Projects State:
      ${activeProjectsInfo.join('\n')}
      
      #### Active Operations Directory:
      ${activeMembersInfo.join('\n')}
      
      #### Security Audit Trail Slice:
      ${auditTrailExcerpt}
      
      Construct your final summary around 4 clear corporate pillars:
      1. WORKFORCE REDISTRIBUTION RECOMMENDATIONS (Detect overloaded teams or unassigned people, offering custom tactical personnel moves)
      2. SECURITY & COMPLIANCE ANOMALIES (Highlight open authorization points, pending approvals or risks)
      3. CRITICAL TIMELINE & SLA RISK FORECAST (Assess project timelines against member capabilities)
      4. COMPACT STRATEGIC RESOLUTION CHECKPOINTS (Provide 3 short, immediate architectural operations steps)
      
      Answer directly without preamble or wordy greetings. Be clinical, authoritative, and enterprise-grade. Direct recommendations only.`;

      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ask-advisor',
          payload: {
            prompt: securityPrompt,
            context: {
              activeWorkspaceId: activeWorkspace.id,
              lastAuditTime: new Date().toISOString()
            }
          }
        })
      });

      const responseData = await res.json();
      if (responseData.text) {
        setAiScanResult(responseData.text);
        logAudit('Initiated LuTrack AI Governance & Performance Assessment Scan', 'Gemini Operations Intelligence', 'security', 'info');
      } else {
        setAiScanResult('Operational link timed out during multi-variable matrix analysis. Please review connection thresholds.');
      }
    } catch (err: any) {
      console.error(err);
      setAiScanResult('Failed to establish server connection to regional BOS intelligence node.');
    } finally {
      setAiScanLoading(false);
    }
  };

  // Filtered members list based on query and tabs
  const filteredMembers = useMemo(() => {
    return workspaceMembers.filter(m => {
      const matchSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          m.role.toLowerCase().includes(searchQuery.toLowerCase());
      const matchRole = selectedRoleFilter === 'all' ? true : m.role === selectedRoleFilter;
      return matchSearch && matchRole;
    });
  }, [workspaceMembers, searchQuery, selectedRoleFilter]);

  // Selected entities for Drawer inspection
  const activeDrawerEntity = useMemo(() => {
    if (!selectedDrawerEntityId) return null;
    if (drawerType === 'member') {
      const mem = workspaceMembers.find(m => m.id === selectedDrawerEntityId);
      if (!mem) return null;
      const assignedTxs = tasks.filter(t => t.assignee_ids.includes(mem.id));
      const assignedProjs = projects.filter(p => assignedTxs.some(t => t.project_id === p.id));
      const history = auditEvents.filter(a => a.actor.toLowerCase().includes(mem.name.toLowerCase()));
      return {
        ...mem,
        tasks: assignedTxs,
        projects: assignedProjs,
        history
      };
    }
    if (drawerType === 'team') {
      const squad = teams.find(t => t.id === selectedDrawerEntityId);
      if (!squad) return null;
      const dept = departments.find(d => d.id === squad.departmentId);
      const teamMems = workspaceMembers.filter((m, idx) => idx % 2 === 0); // Simulated allocations for high-density rendering
      return {
        ...squad,
        departmentName: dept?.name || 'Operations Division',
        members: teamMems,
        projectsCount: squad.activeProjectsCount
      };
    }
    if (drawerType === 'department') {
      const dept = departments.find(d => d.id === selectedDrawerEntityId);
      if (!dept) return null;
      const deptTeams = teams.filter(t => t.departmentId === dept.id);
      const directorName = getDeptHeadName(dept.headId);
      return {
        ...dept,
        directorName,
        teams: deptTeams
      };
    }
    return null;
  }, [drawerType, selectedDrawerEntityId, workspaceMembers, tasks, projects, teams, departments, auditEvents]);

  return (
    <div id="woc-container" className="space-y-6">
      
      {/* ==========================================
          SECTION 1 — WORKSPACE COMMAND HEADER & QUICK ACTIONS
          ========================================== */}
      <div id="woc-header" className="bg-white border border-gray-200.5 rounded-xl p-6 shadow-3xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-gray-150">
          
          {/* Identity & Status */}
          <div className="flex items-start gap-4">
            <div className="p-3 bg-slate-900 text-white rounded-lg shadow-sm">
              <Building className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-gray-900 tracking-tight font-sans">{activeWorkspace.name}</h1>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 tracking-wide font-mono">
                  Enterprise Org Tier
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1 max-w-xl leading-relaxed">{activeWorkspace.description}</p>
              
              {/* High density structural tags */}
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 text-[11px] text-gray-400 font-mono">
                <span className="flex items-center gap-1">
                  <Database className="h-3.5 w-3.5 text-gray-300" /> Storage Capacity: <b className="text-gray-600">4.8 GB / 100 GB</b>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Globe className="h-3.5 w-3.5 text-emerald-505" /> Redundancy status: <b className="text-emerald-700">Multi-Region Live</b>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Shield id="gov-shield-icon" className="h-3.5 w-3.5 text-indigo-505" /> Governance Integrity: <b className="text-indigo-700">Tier A-Rating</b>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Stats Block & Controls */}
          <div className="flex flex-wrap items-center gap-2 lg:self-start">
            <button
              onClick={() => setIsInviteModalOpen(true)}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all shadow-3xs"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Invite Member
            </button>
            <button
              onClick={() => setIsCreateTeamModalOpen(true)}
              className="px-3 py-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-250 rounded-lg text-xs font-semibold transition-all shadow-3xs"
            >
              Assemble Squad
            </button>
            <button
              onClick={() => setIsCreateDeptModalOpen(true)}
              className="px-3 py-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-250 rounded-lg text-xs font-semibold transition-all shadow-3xs"
            >
              Create Department
            </button>
            <button
              onClick={() => {
                setActiveTab('config');
                logAudit('Navigated to core Branding controls via quick shortcut', 'Configurations Frame', 'system');
              }}
              className="px-2 py-1.5 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-850 border border-gray-250 rounded-lg text-xs font-semibold transition-all shadow-3xs"
              title="Branding Defaults"
            >
              <Settings2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Quick action buttons row under title */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-4 text-xs font-semibold text-gray-650">
          <button 
            onClick={() => {
              setActiveTab('rbac');
              logAudit('Invoked interactive Access-Control RBAC Matrix assessment config', 'RBAC Grid', 'permission');
            }} 
            className="p-2.5 rounded-lg border border-gray-150 bg-gray-50/50 hover:bg-gray-50 text-left flex items-center justify-between group transition-all"
          >
            <span className="flex items-center gap-2">
              <FolderLock className="h-4 w-4 text-slate-500" /> Configure Permissions
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
          </button>
          
          <button 
            onClick={() => {
              setActiveTab('intelligence');
              handleExecuteAIGovernanceScan();
            }} 
            className="p-2.5 rounded-lg border border-gray-150 bg-gray-50/50 hover:bg-gray-50 text-left flex items-center justify-between group transition-all"
          >
            <span className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-emerald-500" /> Launch AI Scan
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <button 
            onClick={() => {
              setActiveTab('config');
              logAudit('Requested Automated Policy Engine adjustments', 'Archiving Policies', 'system');
            }} 
            className="p-2.5 rounded-lg border border-gray-150 bg-gray-50/50 hover:bg-gray-50 text-left flex items-center justify-between group transition-all"
          >
            <span className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-indigo-500" /> Lifecycle Controls
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <button 
            onClick={() => {
              setActiveTab('audit');
              logAudit('Inspected official compliance ledger registry', 'Audits Frame', 'security');
            }} 
            className="p-2.5 rounded-lg border border-gray-150 bg-gray-50/50 hover:bg-gray-50 text-left flex items-center justify-between group transition-all"
          >
            <span className="flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-rose-500" /> Enterprise Audit Ledger
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* ==========================================
          SECTION 2 — ORGANIZATIONAL METRICS STRIP (10 High Density Metrics)
          ========================================== */}
      <div id="woc-metrics-strip" className="grid grid-cols-2 md:grid-cols-5 gap-3">
        
        <div className="bg-white border border-gray-200.5 rounded-lg p-3 shadow-3xs flex flex-col justify-between h-[85px]">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">1. Active Members</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">{operationalMetrics.activeMembersCount}</span>
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-gray-100 text-gray-600">Operators</span>
          </div>
        </div>

        <div className="bg-white border border-gray-200.5 rounded-lg p-3 shadow-3xs flex flex-col justify-between h-[85px]">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">2. Active Projects</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">{operationalMetrics.activeProjectsCount}</span>
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-800 border border-emerald-100">Live</span>
          </div>
        </div>

        <div className="bg-white border border-gray-200.5 rounded-lg p-3 shadow-3xs flex flex-col justify-between h-[85px]">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">3. Workspace Health</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className={cn(
              "text-xl font-extrabold tracking-tight",
              operationalMetrics.healthScore > 85 ? "text-emerald-600" : "text-amber-600"
            )}>{operationalMetrics.healthScore}%</span>
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-800">Operational</span>
          </div>
        </div>

        <div className="bg-white border border-gray-200.5 rounded-lg p-3 shadow-3xs flex flex-col justify-between h-[85px]">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">4. Operational Load</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">{operationalMetrics.workloadAverage}%</span>
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-100">Capacity</span>
          </div>
        </div>

        <div className="bg-white border border-gray-200.5 rounded-lg p-3 shadow-3xs flex flex-col justify-between h-[85px]">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">5. Gov Compliance</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">{operationalMetrics.governanceScore}%</span>
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-800 border border-indigo-150">Audit Max</span>
          </div>
        </div>

        <div className="bg-white border border-gray-200.5 rounded-lg p-3 shadow-3xs flex flex-col justify-between h-[85px]">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">6. SLA Status</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xs font-extrabold text-slate-800 tracking-tight truncate max-w-[85px]">{operationalMetrics.slaStatus}</span>
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-rose-50 text-rose-800 border border-rose-100">SOP</span>
          </div>
        </div>

        <div className="bg-white border border-gray-200.5 rounded-lg p-3 shadow-3xs flex flex-col justify-between h-[85px]">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">7. Knowledge Coverage</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">{operationalMetrics.knowledgeRatio}</span>
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">Wiki</span>
          </div>
        </div>

        <div className="bg-white border border-gray-200.5 rounded-lg p-3 shadow-3xs flex flex-col justify-between h-[85px]">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">8. AI Utilization</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">{operationalMetrics.aiUtilization}</span>
            <span className="text-[8px] bg-emerald-600 text-white font-extrabold px-1.5 py-0.5 rounded">Active</span>
          </div>
        </div>

        <div className="bg-white border border-gray-200.5 rounded-lg p-3 shadow-3xs flex flex-col justify-between h-[85px]">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">9. Execution Throughput</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xs font-extrabold text-slate-900 tracking-tight">{operationalMetrics.executionThroughput}</span>
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-50 text-blue-800 border border-blue-150">Cadence</span>
          </div>
        </div>

        <div className="bg-white border border-gray-200.5 rounded-lg p-3 shadow-3xs flex flex-col justify-between h-[85px]">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">10. Team Capacity</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">{operationalMetrics.capacityUtilization}</span>
            <span className="text-[9px] bg-indigo-600 text-white font-extrabold px-1.5 py-0.5 rounded">Optimal</span>
          </div>
        </div>

      </div>

      {/* ==========================================
          NAV MODES CONTROLS PANEL (Tabs)
          ========================================== */}
      <div className="flex items-center justify-between border-b border-gray-205 pb-3">
        <div className="flex items-center gap-1.5 bg-gray-100 p-1.5 rounded-xl border border-gray-250">
          <button
            onClick={() => setActiveTab('explorer')}
            className={cn(
              "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
              activeTab === 'explorer' 
                ? "bg-white text-slate-900 shadow-3xs border border-gray-250/60" 
                : "text-slate-500 hover:text-slate-805"
            )}
          >
            🏢 Organization Explorer
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={cn(
              "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
              activeTab === 'members' 
                ? "bg-white text-slate-900 shadow-3xs border border-gray-250/60" 
                : "text-slate-500 hover:text-slate-805"
            )}
          >
            👥 Member Governance
          </button>
          <button
            onClick={() => setActiveTab('rbac')}
            className={cn(
              "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
              activeTab === 'rbac' 
                ? "bg-white text-slate-900 shadow-3xs border border-gray-250/60" 
                : "text-slate-500 hover:text-slate-805"
            )}
          >
            🛡️ RBAC Settings
          </button>
          <button
            onClick={() => setActiveTab('intelligence')}
            className={cn(
              "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
              activeTab === 'intelligence' 
                ? "bg-white text-slate-900 shadow-3xs border border-gray-250/60" 
                : "text-slate-500 hover:text-slate-805"
            )}
          >
            🧠 AI Intelligence Panel
          </button>
          <button
            onClick={() => setActiveTab('config')}
            className={cn(
              "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
              activeTab === 'config' 
                ? "bg-white text-slate-900 shadow-3xs border border-gray-250/60" 
                : "text-slate-500 hover:text-slate-805"
            )}
          >
            ⚙️ Operational Defaults
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={cn(
              "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
              activeTab === 'audit' 
                ? "bg-white text-slate-900 shadow-3xs border border-gray-250/60" 
                : "text-slate-500 hover:text-slate-805"
            )}
          >
            📋 Audit Center
          </button>
        </div>

        {/* Sync Status / Quick Indicator */}
        <div className="text-[10px] text-gray-400 font-mono flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-gray-300" />
          UTC: 2026-05-20 08:56
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: ACTIVE INTERACTIVE PANEL MODULES */}
        <div className="lg:col-span-8 space-y-6">

          {/* ==========================================
              SECTION 3 — WORKSPACE ORGANIZATIONAL EXPLORER
              ========================================== */}
          {activeTab === 'explorer' && (
            <div id="org-explorer-card" className="bg-white border border-gray-200.5 rounded-xl p-5 shadow-3xs space-y-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-gray-900 tracking-tight flex items-center gap-2">
                    <Building className="h-4.5 w-4.5 text-indigo-650" /> Workspace Organization Explorer
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">Enterprise departmental hierarchy, ownership alignment, and squad distributions.</p>
                </div>
                <div className="flex gap-1.5 text-[11px] font-semibold text-gray-500">
                  <span className="px-2 py-0.5 bg-gray-100 rounded-md">Workspace: {activeWorkspace.id}</span>
                </div>
              </div>

              {/* Functional Organizational Tree */}
              <div className="space-y-4">
                {departments.map(dept => {
                  const deptTeams = teams.filter(t => t.departmentId === dept.id);
                  const isExpanded = !!expandedDepts[dept.id];
                  
                  return (
                    <div key={dept.id} className="border border-gray-200/80 rounded-xl overflow-hidden transition-all shadow-4xs">
                      {/* Department Header */}
                      <div className="bg-slate-55/40 hover:bg-slate-50 p-3.5 flex items-center justify-between transition cursor-pointer select-none" onClick={() => toggleDept(dept.id)}>
                        <div className="flex items-center gap-3">
                          {isExpanded ? <ChevronDown className="h-4 w-4 text-gray-400" /> : <ChevronRight className="h-4 w-4 text-gray-400" />}
                          <div className="w-2 w-2 h-2.5 rounded bg-indigo-600" />
                          <div>
                            <span className="text-xs font-bold text-gray-800 tracking-tight block hover:underline" onClick={(e) => {
                              e.stopPropagation();
                              handleOpenDrawer('department', dept.id);
                            }}>
                              {dept.name}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono uppercase block">{dept.operationalUnit} • <b>Director:</b> {getDeptHeadName(dept.headId)}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs font-mono">
                          <div className="text-right">
                            <span className="text-[10px] text-gray-400 block uppercase">Ownership Allocation</span>
                            <span className="text-[11px] font-semibold text-gray-700">{deptTeams.length} Active Squads</span>
                          </div>
                          
                          <div className="text-right hidden sm:block">
                            <span className="text-[10px] text-gray-400 block uppercase">Operational Risk</span>
                            <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1 justify-end">
                              <CheckCircle className="h-3 w-3 inline" /> Low Ex
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Expandable Department Content (Active Teams Listing) */}
                      {isExpanded && (
                        <div className="border-t border-gray-150 p-4 bg-gray-50/20 space-y-3 pl-8">
                          {deptTeams.length === 0 ? (
                            <p className="text-[11px] text-gray-400 italic">No operational squads mapped to this department division.</p>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {deptTeams.map(squad => (
                                <div 
                                  key={squad.id} 
                                  onClick={() => handleOpenDrawer('team', squad.id)}
                                  className="bg-white border border-gray-200 hover:border-indigo-405 p-3.5 rounded-lg shadow-4xs cursor-pointer hover:shadow-2xs transition group"
                                >
                                  <div className="flex items-start justify-between">
                                    <div>
                                      <span className="text-xs font-bold text-gray-800 group-hover:text-indigo-600 block">{squad.name}</span>
                                      <span className="text-[10px] text-gray-400 block font-mono mt-0.5">Leader: {getTeamLeadName(squad.leadId)}</span>
                                    </div>
                                    <span className={cn(
                                      "text-[9px] font-semibold px-2 py-0.5 rounded font-mono",
                                      squad.workloadScore > 85 ? "bg-rose-50 text-rose-700 border border-rose-200" :
                                      squad.workloadScore > 65 ? "bg-amber-50 text-amber-700 border border-amber-200" :
                                      "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    )}>
                                      Load: {squad.workloadScore}%
                                    </span>
                                  </div>

                                  <div className="flex items-center justify-between mt-3 text-[10px] text-gray-400 font-mono uppercase bg-slate-50/50 p-1.5 rounded">
                                    <span>Projects Count: <b>{squad.activeProjectsCount}</b></span>
                                    <span className="text-indigo-600 font-bold group-hover:underline flex items-center gap-0.5">Details <ArrowRight className="h-3 w-3" /></span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Quick Squad Insertion */}
                          <div className="pt-2">
                            <button
                              onClick={() => {
                                setNewTeamDept(dept.id);
                                setIsCreateTeamModalOpen(true);
                              }}
                              className="text-[11px] font-bold text-indigo-600 hover:text-indigo-805 flex items-center gap-1 hover:underline"
                            >
                              <Plus className="h-3.5 w-3.5" /> Append Squad to &ldquo;{dept.name}&rdquo;
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Organizational Structure Instruction Note */}
              <div className="bg-indigo-50/50 border border-indigo-150 p-3.5 rounded-lg flex items-start gap-2.5">
                <Info className="h-4.5 w-4.5 text-indigo-600 shrink-0 mt-0.5" />
                <div className="text-xs text-indigo-900 leading-relaxed">
                  <b>Enterprise Assignment Mapping Rules:</b> Clicking on any Squad Card or Department link launches its complete operational detail drawer. You can reassess task allocations and align human resources interactively.
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              SECTION 4 — ENTERPRISE MEMBER MANAGEMENT SYSTEM
              ========================================== */}
          {activeTab === 'members' && (
            <div id="member-operations-card" className="bg-white border border-gray-200.5 rounded-xl p-5 shadow-3xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-gray-900 tracking-tight flex items-center gap-2">
                    <Users className="h-4.5 w-4.5 text-indigo-650" /> Enterprise Member Operations Grid
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5 text-left">Audit security parameters, workload capacities, permission groups and alignment metrics.</p>
                </div>
              </div>

              {/* Filters Actions Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50/80 p-3 rounded-lg border border-gray-200/80 text-xs">
                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                  <Search className="h-4 w-4 text-gray-400" />
                  <input
                    id="member-search-input"
                    type="text"
                    placeholder="Search name, email, role context..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent border-none text-xs focus:outline-none focus:ring-0 placeholder-gray-400 flex-1"
                  />
                </div>
                
                <div className="flex items-center gap-2 self-end">
                  <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider font-mono">Role Class:</span>
                  <select
                    id="role-filter-dropdown"
                    value={selectedRoleFilter}
                    onChange={(e) => setSelectedRoleFilter(e.target.value)}
                    className="bg-white border border-gray-250 rounded p-1 text-[11px] font-bold uppercase cursor-pointer"
                  >
                    <option value="all">All Roles</option>
                    <option value="owner">Owner</option>
                    <option value="admin">Admin</option>
                    <option value="director">Director</option>
                    <option value="manager">Manager</option>
                    <option value="lead">Lead</option>
                    <option value="member">Member</option>
                  </select>
                </div>
              </div>

              {/* Infinite High density Members List Grid */}
              <div className="space-y-3">
                {filteredMembers.length === 0 ? (
                  <p className="text-xs text-gray-400 font-mono py-8 text-center italic border border-dashed rounded-xl">No active enterprise operators match the query rules.</p>
                ) : (
                  filteredMembers.map(member => {
                    // Compute custom context specs
                    const memberTasksCount = tasks.filter(t => t.assignee_ids.includes(member.id)).length;
                    const overdueTasksCount = tasks.filter(t => t.assignee_ids.includes(member.id) && t.due_date && new Date(t.due_date) < new Date() && !t.status_id.includes('completed')).length;
                    const workloadRatingScore = Math.min(memberTasksCount * 25, 100);
                    const workloadRatingColor = workloadRatingScore > 80 ? 'text-rose-600 bg-rose-50 border-rose-200' : workloadRatingScore > 50 ? 'text-amber-600 bg-amber-50 border-amber-200' : 'text-emerald-600 bg-emerald-50 border-emerald-200';
                    
                    return (
                      <div 
                        key={member.id} 
                        className="border border-gray-200 hover:border-indigo-305 bg-white p-4 rounded-xl shadow-4xs transition hover:shadow-3xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        {/* Member Identity Context */}
                        <div className="flex items-start gap-3.5 min-w-[220px]">
                          {member.avatar_url ? (
                            <img 
                              src={member.avatar_url} 
                              alt={member.name} 
                              className="h-9 w-9 rounded-lg object-cover border border-gray-200 shadow-4xs" 
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="h-9 w-9 rounded-lg bg-indigo-100 text-indigo-700 font-extrabold flex items-center justify-center text-xs shadow-4xs">
                              {member.name.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <span 
                              className="text-xs font-bold text-slate-800 hover:text-indigo-600 hover:underline cursor-pointer block"
                              onClick={() => handleOpenDrawer('member', member.id)}
                            >
                              {member.name}
                            </span>
                            <span className="text-[10px] text-gray-400 block font-mono mt-0.5">{member.email}</span>
                            <span className="text-[9px] font-bold text-gray-500 font-mono uppercase bg-slate-100 py-0.5 px-1.5 rounded inline-block mt-1">
                              ID: {member.id}
                            </span>
                          </div>
                        </div>

                        {/* Execution Context */}
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] font-mono min-w-[125px]">
                          <div>
                            <span className="text-[9px] text-gray-400 block">ACTIVE TASKS</span>
                            <span className="font-bold text-gray-700">{memberTasksCount} Tasks</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-gray-400 block">SLA OVERDUE</span>
                            <span className={cn(
                              "font-bold",
                              overdueTasksCount > 0 ? "text-rose-600 font-extrabold" : "text-gray-500"
                            )}>{overdueTasksCount} Items</span>
                          </div>
                        </div>

                        {/* Governance clear classification with role assignments switcher */}
                        <div className="flex flex-col gap-1 min-w-[130px]">
                          <span className="text-[9px] text-gray-400 font-bold uppercase font-mono">clear clearance authorization:</span>
                          <select
                            id={`role-switch-${member.id}`}
                            value={member.role}
                            onChange={(e) => handleRoleReassign(member.id, e.target.value as WorkspaceRole)}
                            className="bg-[#FAFAFA] border border-gray-250 py-0.5 px-2 rounded text-[10px] uppercase font-bold text-slate-705 cursor-pointer max-w-xs focus:ring-1 focus:ring-indigo-550"
                          >
                            <option value="owner">Owner (Full Base)</option>
                            <option value="admin">Admin Override</option>
                            <option value="director">Director Level</option>
                            <option value="manager">Manager Ops</option>
                            <option value="lead">Lead Supervisor</option>
                            <option value="member">Contributor</option>
                            <option value="guest">Guest Read</option>
                          </select>
                        </div>

                        {/* Workload score indicator */}
                        <div className="flex flex-col items-end gap-1 text-right min-w-[90px]">
                          <span className="text-[9px] text-gray-400 font-bold uppercase font-mono">Workload Index</span>
                          <span className={cn(
                            "text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase",
                            workloadRatingColor
                          )}>
                            {workloadRatingScore}% Load
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ==========================================
              SECTION 5 — ROLE + PERMISSION GOVERNANCE SYSTEM
              ========================================== */}
          {activeTab === 'rbac' && (
            <div id="rbac-matrix-card" className="bg-white border border-gray-200.5 rounded-xl p-5 shadow-3xs space-y-4">
              <div>
                <h2 className="text-sm font-bold text-gray-900 tracking-tight flex items-center gap-2">
                  <Shield id="rbac-matrix-shield" className="h-4.5 w-4.5 text-indigo-650" /> Enterprise Role-Based Access Matrix (RBAC)
                </h2>
                <p className="text-xs text-gray-400 mt-0.5 text-left">Overriding specific clearance scopes defines baseline access rights across all modules.</p>
              </div>

              {/* High Density Overrides Grid Matrix */}
              <div className="overflow-x-auto border border-gray-200 rounded-xl shadow-4xs">
                <table id="rbac-matrix-table" className="w-full text-left border-collapse text-xs">
                  <thead className="bg-[#FAFAFA] border-b border-gray-200 font-mono font-bold text-gray-500 uppercase tracking-tight text-[10px]">
                    <tr>
                      <th className="p-3.5">BASE ROLE PLATFORM</th>
                      <th className="p-3.5 text-center">WORKSPACE</th>
                      <th className="p-3.5 text-center">PROJECTS</th>
                      <th className="p-3.5 text-center">CRM ENGINE</th>
                      <th className="p-3.5 text-center">KNOWLEDGE</th>
                      <th className="p-3.5 text-center">FINANCIALS</th>
                      <th className="p-3.5 text-center">AUTOMATIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150 text-slate-700">
                    {['owner', 'admin', 'director', 'manager', 'lead', 'member', 'guest'].map(roleLabel => {
                      const getStatusStr = (scope: PermissionOverride['scope']) => {
                        const cell = permissionOverrides.find(o => o.role === roleLabel && o.scope === scope);
                        return cell ? cell.enabled : false;
                      };

                      return (
                        <tr key={roleLabel} className="hover:bg-slate-50/50 transition font-sans">
                          <td className="p-3.5 font-bold uppercase font-mono tracking-tight text-slate-800 text-[11px] flex items-center gap-1.5">
                            <Lock className="h-3 w-3 text-slate-400" /> {roleLabel}
                          </td>
                          <td className="p-3.5 text-center">
                            <input
                              type="checkbox"
                              checked={getStatusStr('workspace')}
                              onChange={() => handlePermissionToggle(roleLabel, 'workspace')}
                              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                              disabled={roleLabel === 'owner'}
                            />
                          </td>
                          <td className="p-3.5 text-center">
                            <input
                              type="checkbox"
                              checked={getStatusStr('project')}
                              onChange={() => handlePermissionToggle(roleLabel, 'project')}
                              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                              disabled={roleLabel === 'owner'}
                            />
                          </td>
                          <td className="p-3.5 text-center">
                            <input
                              type="checkbox"
                              checked={getStatusStr('crm')}
                              onChange={() => handlePermissionToggle(roleLabel, 'crm')}
                              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                              disabled={roleLabel === 'owner'}
                            />
                          </td>
                          <td className="p-3.5 text-center">
                            <input
                              type="checkbox"
                              checked={getStatusStr('knowledge')}
                              onChange={() => handlePermissionToggle(roleLabel, 'knowledge')}
                              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                              disabled={roleLabel === 'owner'}
                            />
                          </td>
                          <td className="p-3.5 text-center">
                            <input
                              type="checkbox"
                              checked={getStatusStr('financial')}
                              onChange={() => handlePermissionToggle(roleLabel, 'financial')}
                              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                              disabled={roleLabel === 'owner'}
                            />
                          </td>
                          <td className="p-3.5 text-center">
                            <input
                              type="checkbox"
                              checked={getStatusStr('workflow')}
                              onChange={() => handlePermissionToggle(roleLabel, 'workflow')}
                              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                              disabled={roleLabel === 'owner'}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Interactive warning and instructions */}
              <div className="bg-amber-50 border border-amber-200.5 p-3.5 rounded-lg flex gap-3 text-amber-900 leading-relaxed text-xs">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <b>Security Context Overrides Warning:</b> Modifying the permissions settings adjusts actual client execution clearances in real-time. Members operating at lower tiers will instantly see affected features locked out.
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              SECTION 10 — BOS AI GOVERNANCE CENTER
              ========================================== */}
          {activeTab === 'intelligence' && (
            <div id="ai-governance-card" className="bg-white border border-gray-200.5 rounded-xl p-5 shadow-3xs space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-gray-900 tracking-tight flex items-center gap-2">
                    <Brain className="h-4.5 w-4.5 text-emerald-600" /> BOS AI Governance Center
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">Automated organizational risk diagnostics, structural models, and permission auditing.</p>
                </div>
                <button
                  id="gemini-governance-scan-btn"
                  onClick={handleExecuteAIGovernanceScan}
                  disabled={aiScanLoading}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white rounded-lg text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1.5 shadow-3xs"
                >
                  <RefreshCw className={cn("h-3.5 w-3.5", aiScanLoading ? "animate-spin" : "")} />
                  {aiScanLoading ? 'Scanning...' : 'Run Governance AI Scan'}
                </button>
              </div>

              {/* Real time output or simulated instructions */}
              {aiScanLoading ? (
                <div className="space-y-3.5 py-12 text-center text-xs text-gray-400 font-mono">
                  <div className="relative w-12 h-12 mx-auto">
                    <div className="absolute inset-0 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
                  </div>
                  <p className="uppercase tracking-wider">Assembling workspace structural graph metrics...</p>
                  <p className="italic text-[10px] text-gray-300">Evaluating role compliance, budget variances, and overloaded members.</p>
                </div>
              ) : aiScanResult ? (
                <div id="ai-scan-results-container" className="bg-slate-50 border border-slate-200.5 rounded-xl p-5 text-xs text-slate-700 space-y-4 shadow-3xs pr-6">
                  <div className="flex items-center gap-1.5 border-b border-gray-200 pb-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">
                    <Brain className="h-4 w-4 text-emerald-600" /> Gemini Security Audit Analysis
                  </div>
                  <div className="leading-relaxed whitespace-pre-line text-xs font-sans text-slate-805">
                    {aiScanResult}
                  </div>
                </div>
              ) : (
                <div className="border border-dashed border-gray-250 rounded-xl p-8 text-center text-xs text-gray-400 space-y-3">
                  <Brain className="h-8 w-8 text-indigo-400 mx-auto animate-pulse" />
                  <p className="font-bold uppercase tracking-wider font-mono">Governance Scanner Initialized</p>
                  <p className="max-w-md mx-auto leading-relaxed">Press above to authorize the BOS Executive intelligence modules to evaluate Active Departments, CRM Overviews, and Activity Logs.</p>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              SECTION 8 — WORKSPACE CONFIGURATION SYSTEM
              ========================================== */}
          {activeTab === 'config' && (
            <div id="branding-config-card" className="bg-white border border-gray-200.5 rounded-xl p-5 shadow-3xs space-y-5">
              <div>
                <h2 className="text-sm font-bold text-gray-900 tracking-tight flex items-center gap-2">
                  <Settings2 className="h-4.5 w-4.5 text-indigo-650" /> Workspace Branding & Lifecycle Defaults
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">Customize global identity tags, automated storage archiving, and administrative rules.</p>
              </div>

              <div id="branding-inner-grid" className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                
                {/* Visual Identity */}
                <div className="space-y-3.5 p-4 border border-gray-150 rounded-xl bg-gray-50/30">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono block">Visual Identity & Labels</span>
                  
                  <div className="space-y-1.5">
                    <label className="font-bold text-gray-700">Enterprise Workspace Label</label>
                    <input
                      id="branding-name-input"
                      type="text"
                      className="w-full bg-white border border-gray-250 rounded-lg p-2 font-semibold shadow-3xs"
                      value={workspaceBrandingName}
                      onChange={(e) => setWorkspaceBrandingName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-gray-700">Detailed Scope Description</label>
                    <textarea
                      id="branding-desc-textarea"
                      rows={3}
                      className="w-full bg-white border border-gray-250 rounded-lg p-2 leading-relaxed shadow-3xs"
                      value={workspaceDesc}
                      onChange={(e) => setWorkspaceDesc(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-gray-700 block">Workspace Base Motif Hex Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={primaryBrandColor}
                        onChange={(e) => setPrimaryBrandColor(e.target.value)}
                        className="h-8 w-8 rounded border-none cursor-pointer bg-white"
                      />
                      <span className="font-mono text-xs">{primaryBrandColor}</span>
                    </div>
                  </div>
                </div>

                {/* Operations Archiving & Security Controls */}
                <div className="space-y-3.5 p-4 border border-gray-150 rounded-xl bg-gray-50/30">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono block">Retention Policies & Systems Rules</span>
                  
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 flex justify-between">
                      <span>Audit Trail Auto-Retention Limit:</span>
                      <span className="text-indigo-600 font-bold font-mono">{systemAlertRetentionWeeks} Weeks</span>
                    </label>
                    <input
                      type="range"
                      min={4}
                      max={52}
                      value={systemAlertRetentionWeeks}
                      onChange={(e) => setSystemAlertRetentionWeeks(parseInt(e.target.value))}
                      className="w-full accent-slate-800"
                    />
                  </div>

                  <div className="space-y-1 pt-1.5">
                    <label className="font-bold text-gray-700 flex justify-between">
                      <span>SLA Archiving Age Cutoff:</span>
                      <span className="text-indigo-600 font-bold font-mono">{archivePolicyMonths} Months</span>
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={24}
                      value={archivePolicyMonths}
                      onChange={(e) => setArchivePolicyMonths(parseInt(e.target.value))}
                      className="w-full accent-slate-800"
                    />
                  </div>

                  <div className="pt-2 border-t border-gray-200.5 space-y-2">
                    <label className="flex items-center justify-between font-semibold text-gray-700 cursor-pointer">
                      <span>Enforce Strict Approval Chains</span>
                      <input
                        type="checkbox"
                        checked={approvalChainsRequired}
                        onChange={() => setApprovalChainsRequired(!approvalChainsRequired)}
                        className="rounded border-gray-300 text-indigo-600"
                      />
                    </label>

                    <label className="flex items-center justify-between font-semibold text-gray-700 cursor-pointer">
                      <span>Live Gemini Co-Pilot Assistance</span>
                      <input
                        type="checkbox"
                        checked={aiAutoAssistance}
                        onChange={() => setAiAutoAssistance(!aiAutoAssistance)}
                        className="rounded border-gray-300 text-indigo-300"
                      />
                    </label>
                  </div>
                </div>

              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  id="branding-save-btn"
                  onClick={handleSaveWorkspaceBranding}
                  className="px-4 py-2 bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition text-xs shadow-3xs"
                >
                  Save Workspace branding Configurations
                </button>
              </div>
            </div>
          )}

          {/* ==========================================
              SECTION 11 — AUDIT + ACTIVITY CENTER (ENTERPRISE AUDIT + ACTIVITY SYSTEM)
              ========================================== */}
          {activeTab === 'audit' && (
            <div id="audit-trail-card" className="bg-white border border-gray-200.5 rounded-xl p-5 shadow-3xs space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-gray-900 tracking-tight flex items-center gap-2">
                    <FileCheck className="h-4.5 w-4.5 text-indigo-650" /> Enterprise Security Audit & Event Registry
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">Read-only logging tracker of personnel modifications, credential adjustments, and executive policies.</p>
                </div>
                <span className="text-[10px] uppercase font-mono bg-rose-50 text-rose-700 font-bold border border-rose-200 py-1 px-2.5 rounded">
                  Status: Secure Ledger Local
                </span>
              </div>

              {/* Interactive Audit Events Log List */}
              <div className="space-y-2 max-h-[460px] overflow-y-auto">
                {auditEvents.map(event => (
                  <div 
                    key={event.id} 
                    className={cn(
                      "p-3 rounded-lg border text-xs font-sans flex flex-col sm:flex-row sm:items-center justify-between gap-3",
                      event.severity === 'critical' ? 'bg-rose-50/50 border-rose-200' :
                      event.severity === 'warning' ? 'bg-amber-50/40 border-amber-200' :
                      'bg-slate-50/80 border-slate-200'
                    )}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={cn(
                          "text-[8px] px-1.5 py-0.2 rounded font-extrabold uppercase font-mono select-none tracking-wider border",
                          event.category === 'security' ? 'bg-red-50 text-red-800 border-red-200' :
                          event.category === 'permission' ? 'bg-amber-50 text-amber-800 border-amber-250' :
                          event.category === 'role_change' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                          'bg-slate-100 text-slate-705 border-slate-200'
                        )}>
                          {event.category}
                        </span>
                        
                        <span className="text-[10px] text-gray-400 font-mono" suppressHydrationWarning>
                          {new Date(event.timestamp).toLocaleString('en-US', { hour12: false })}
                        </span>
                      </div>
                      <p className="text-gray-800 leading-relaxed font-semibold">{event.action}</p>
                      <p className="text-[10px] text-gray-400 font-mono">Affected Context Target: <b className="text-gray-600">{event.target}</b></p>
                    </div>

                    <div className="text-right sm:self-center shrink-0">
                      <span className="text-[9px] text-gray-400 block font-mono">EXECUTING ACTOR</span>
                      <span className="text-[11px] font-bold text-gray-700 font-mono">{event.actor}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* ==========================================
            SECTION 6 — WORKSPACE EXECUTION INTELLIGENCE (RIGHT PANEL)
            ========================================== */}
        <div className="lg:col-span-4 space-y-6">

          {/* A. MULTI-WORKSPACE SWITCHER SYSTEM */}
          <div id="multi-workspace-switcher-card" className="bg-indigo-950 text-white rounded-xl p-5 shadow-sm space-y-4 font-sans">
            <span className="text-[9px] font-extrabold text-blue-300 uppercase tracking-widest font-mono block">SECTION 9: Multi-Workspace comparison switcher</span>
            
            <div className="space-y-3">
              {allAvailableWorkspaces.map(ws => {
                const isActive = ws.id === activeWorkspace.id;
                const fakeHealth = ws.id === 'ws-apex' ? 96 : 89;
                const fakeScale = ws.id === 'ws-apex' ? '4 members | 3 Projects' : '2 members | 1 Project';

                return (
                  <div
                    key={ws.id}
                    className={cn(
                      "p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between",
                      isActive 
                        ? "bg-slate-900/90 border-blue-400 shadow-md" 
                        : "bg-indigo-900/40 border-indigo-800/80 hover:bg-indigo-900/70"
                    )}
                    onClick={() => {
                      if (!isActive) {
                        const globalWss = LuTrackDB.getWorkspaces();
                        const selected = globalWss.find(w => w.id === ws.id);
                        if (selected) {
                          // Change workspace via custom activity logger
                          localStorage.setItem(`lutrack_active_ws`, selected.id);
                          logAudit(`Switched active organizational governance frame`, `Active space: "${selected.name}"`, 'system');
                          logAudit(`Transited into ${selected.name} execution dashboard console`, `Organization Switcher`, 'system');
                          onRefresh();
                          window.location.reload(); // Quick reset state
                        }
                      }
                    }}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold font-sans tracking-tight block truncate max-w-[150px]">{ws.name}</span>
                        {isActive && <span className="text-[8px] bg-blue-500 text-white px-1 py-0.2 rounded font-bold uppercase select-none font-mono">ACTIVE</span>}
                      </div>
                      <span className="text-[10px] text-indigo-200 block truncate max-w-[180px] font-mono mt-0.5">{fakeScale}</span>
                    </div>

                    <div className="text-right flex flex-col justify-center items-end">
                      <span className="text-[9px] text-indigo-305 block font-mono">HEALTH</span>
                      <span className="text-xs font-bold text-emerald-400 font-mono">{fakeHealth}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* B. OPERATIONAL RISKS & TIMELINES */}
          <div className="bg-white border border-gray-200.5 rounded-xl p-5 shadow-3xs space-y-4">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono block">6A. Current Operational Risks</span>
            
            <div className="space-y-3">
              {/* Overloaded Team Check */}
              <div className="p-3 bg-rose-50 border border-rose-150 rounded-lg space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
                  <AlertTriangle className="h-4.5 w-4.5 text-rose-650 animate-pulse" />
                  Overloaded Squad Detected: ICU Outfitting
                </div>
                <p className="text-[11px] text-rose-700 leading-relaxed pl-6">
                  SLA throughput index is currently exceeding 92% capacity limits. Consider immediate task reallocations or resource borrowing.
                </p>
              </div>

              {/* Execution bottleneck */}
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                  <Clock className="h-4.5 w-4.5 text-amber-600" />
                  Timeline Dependency Bottleneck
                </div>
                <p className="text-[11px] text-amber-700 leading-relaxed pl-6">
                  Task &ldquo;Obtain Clinical HVAC&rdquo; is currently blocking &ldquo;Structural Seismic Verification&rdquo; on the Riverfront Phase II outfitting.
                </p>
              </div>
            </div>
          </div>

          {/* C. SECURITY & COMPLIANCE ANOMALIES */}
          <div className="bg-white border border-gray-200.5 rounded-xl p-5 shadow-3xs space-y-3.5">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono block">6B. Security & Compliance ledger</span>
            
            <div className="space-y-2.5 text-[11px]">
              <div className="flex items-center justify-between p-2 hover:bg-slate-50 rounded transition-colors duration-150">
                <span className="text-gray-500 font-medium font-sans">1. Double-Owner Authorization</span>
                <span className="px-2 py-0.5 bg-emerald-100 border border-emerald-200 text-emerald-805 font-bold uppercase rounded text-[9px] font-mono">Secured</span>
              </div>
              <div className="flex items-center justify-between p-2 hover:bg-slate-50 rounded transition-colors duration-150">
                <span className="text-gray-500 font-medium font-sans">2. Default RBAC Overrides</span>
                <span className="px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-805 font-bold uppercase rounded text-[9px] font-mono">3 Rules Custom</span>
              </div>
              <div className="flex items-center justify-between p-2 hover:bg-slate-50 rounded transition-colors duration-150">
                <span className="text-gray-500 font-medium font-sans">3. Pending Operations Approvals</span>
                <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-805 font-bold uppercase rounded text-[9px] font-mono">None pending</span>
              </div>
              <div className="flex items-center justify-between p-2 hover:bg-slate-50 rounded transition-colors duration-150">
                <span className="text-gray-500 font-medium font-sans">4. Active Workspace Access Scope</span>
                <span className="px-2 py-0.5 bg-slate-100 text-slate-705 font-bold uppercase rounded text-[9px] font-mono">Internal only</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* ==========================================
          SECTION 7 — WORKSPACE DETAIL DRAWERS
          ========================================== */}
      {drawerType && activeDrawerEntity && (
        <div id="woc-drawer-backdrop" className="fixed inset-0 z-50 overflow-hidden flex justify-end bg-black/40">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto border-l border-gray-250 animate-slide-in duration-200">
            
            {/* Drawer Header */}
            <div>
              <div className="p-6 border-b border-gray-150 bg-gray-50/50 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-indigo-600 font-mono tracking-widest block">Governance Detail Inspector</span>
                  <h3 className="text-base font-extrabold text-slate-900 tracking-tight mt-0.5">
                    {drawerType === 'member' ? `Member: ${(activeDrawerEntity as any).name}` :
                     drawerType === 'team' ? `Squad: ${(activeDrawerEntity as any).name}` :
                     `Department: ${(activeDrawerEntity as any).name}`}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setDrawerType(null);
                    setSelectedDrawerEntityId(null);
                  }}
                  className="text-gray-400 hover:text-gray-700 bg-white border border-gray-200 p-1.5 rounded-lg text-xs font-bold transition shadow-4xs"
                >
                  Dismiss
                </button>
              </div>

              {/* Drawer Content */}
              <div className="p-6 space-y-6 text-xs text-slate-700">
                
                {/* 7A. OPERATIONAL SUMMARY STATS */}
                <div className="space-y-2.5">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest font-mono block">A. Operational metrics Summary</span>
                  
                  {drawerType === 'member' && (
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-gray-50 p-3 rounded-lg text-center border">
                        <span className="text-[9px] text-gray-400 uppercase block font-mono">Assignments</span>
                        <span className="text-base font-extrabold text-slate-800 tracking-tight block">{(activeDrawerEntity as any).tasks.length} Tasks</span>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center border">
                        <span className="text-[9px] text-gray-400 uppercase block font-mono">Projects Count</span>
                        <span className="text-base font-extrabold text-slate-800 tracking-tight block">{(activeDrawerEntity as any).projects.length} Projs</span>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center border">
                        <span className="text-[9px] text-gray-400 uppercase block font-mono">Access clearances</span>
                        <span className="text-[10px] text-indigo-700 uppercase font-extrabold block mt-1">{(activeDrawerEntity as any).role}</span>
                      </div>
                    </div>
                  )}

                  {drawerType === 'team' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-50 p-3 rounded-lg text-center border">
                        <span className="text-[9px] text-gray-400 uppercase block font-mono">Assigned Projects</span>
                        <span className="text-base font-extrabold text-slate-800 tracking-tight block">{(activeDrawerEntity as any).projectsCount} Managed</span>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center border">
                        <span className="text-[9px] text-gray-400 uppercase block font-mono">Workload Intensity</span>
                        <span className="text-base font-extrabold text-rose-650 tracking-tight block">{(activeDrawerEntity as any).workloadScore}%</span>
                      </div>
                    </div>
                  )}

                  {drawerType === 'department' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-50 p-3 rounded-lg text-center border">
                        <span className="text-[9px] text-gray-400 uppercase block font-mono">Assigned Squads</span>
                        <span className="text-base font-extrabold text-slate-800 tracking-tight block">{(activeDrawerEntity as any).teams?.length || 0} squads</span>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center border">
                        <span className="text-[9px] text-gray-400 uppercase block font-mono">Director Supervisor</span>
                        <span className="text-xs font-extrabold text-slate-800 block truncate max-w-xs mt-1">{(activeDrawerEntity as any).directorName}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 7B. LINKED PROJECTS OR DEPENDENCIES */}
                <div className="space-y-3">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest font-mono block">B. Linked Active Projects / dependencies</span>
                  
                  {drawerType === 'member' && (
                    <div className="space-y-1.5">
                      {((activeDrawerEntity as any).projects.length === 0) ? (
                        <p className="text-xs text-gray-400 italic">No direct executive ownership mapped targeting active schedules.</p>
                      ) : (
                        (activeDrawerEntity as any).projects.map((proj: any) => (
                          <div key={proj.id} className="p-3 border border-gray-200.5 rounded-xl bg-gray-50/20 flex justify-between items-center">
                            <div>
                              <span className="font-bold text-gray-800">{proj.name}</span>
                              <p className="text-[10px] text-gray-400 line-clamp-1 mt-0.5">{proj.description}</p>
                            </div>
                            <span className="px-2 py-0.5 bg-indigo-50 border text-[9px] text-indigo-700 font-bold rounded capitalize font-mono">{proj.status}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {drawerType === 'team' && (
                    <div className="space-y-1.5 text-xs">
                      <p className="font-semibold text-gray-650">Personnel Allocations of Squad:</p>
                      <div className="grid grid-cols-1 gap-2">
                        {(activeDrawerEntity as any).members.map((mem: any) => (
                          <div key={mem.id} className="p-2 border border-gray-150 bg-[#FAFAFA] rounded-lg flex items-center gap-2">
                            <div className="w-6 h-6 rounded bg-indigo-100 text-indigo-650 font-bold flex items-center justify-center text-[10px] font-mono">{mem.name.substring(0,2)}</div>
                            <div>
                              <span className="font-bold text-gray-800">{mem.name}</span>
                              <p className="text-[10px] text-gray-400">Clearances: <b className="uppercase">{mem.role}</b></p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {drawerType === 'department' && (
                    <div className="space-y-2">
                      <p className="font-semibold text-gray-650">Subordinated Team Structures:</p>
                      {(activeDrawerEntity as any).teams.map((t: any) => (
                        <div key={t.id} className="p-2.5 border bg-white rounded-lg flex justify-between items-center">
                          <span><b>{t.name}</b></span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 font-bold font-mono">Load: {t.workloadScore}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 7C. ACTIVITY TIMELINE LOGGER */}
                <div className="space-y-3">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest font-mono block">C. Historic Audit timeline logs</span>
                  
                  {drawerType === 'member' && (
                    <div className="space-y-2.5">
                      {((activeDrawerEntity as any).history.length === 0) ? (
                        <p className="text-xs text-gray-400 italic">No custom audit actions recorded regarding this operator in current cycle.</p>
                      ) : (
                        (activeDrawerEntity as any).history.map((h: any) => (
                          <div key={h.id} className="p-2.5 bg-slate-50 border rounded-lg text-[11px] font-sans">
                            <span className="text-[9px] text-gray-400 font-mono block mb-0.5">{new Date(h.timestamp).toLocaleDateString()}</span>
                            <b>{h.action}</b> regarding <span className="text-indigo-600 font-bold">{h.target}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {drawerType !== 'member' && (
                    <div className="p-3 border border-dashed text-center text-gray-400 italic rounded">
                      Historic audit trail filtered at corporate division node logs.
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Close action at bottom */}
            <div className="p-6 border-t border-gray-150 bg-gray-50/30">
              <button
                onClick={() => {
                  setDrawerType(null);
                  setSelectedDrawerEntityId(null);
                }}
                className="w-full py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 font-bold text-center border shadow-3xs"
              >
                Retreat Inspector Drawer
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ==========================================
          MODALS FOR ACTIONS (Invite, Team, Department Creation)
          ========================================== */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 bg-black/45 flex items-center justify-center z-50 p-4">
          <form 
            id="invite-member-modal" 
            onSubmit={handleInviteMemberSubmit}
            className="bg-white border rounded-xl shadow-2xl p-6 max-w-sm w-full space-y-4 animate-scale-up"
          >
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-slate-800 text-sm">Clear Boarding: Invite Operations Member</h3>
              <button type="button" onClick={() => setIsInviteModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            
            <div className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-650">Full Name</label>
                <input
                  id="invite-name-input"
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="e.g. Timothy Thorne"
                  className="w-full bg-white border border-gray-250 rounded-lg p-2 font-semibold shadow-4xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-650">Corporate Email</label>
                <input
                  id="invite-email-input"
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="e.g. t.thorne@lutrack.com"
                  className="w-full bg-white border border-gray-250 rounded-lg p-2 font-semibold shadow-4xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-650">Baseline RBAC Scope clearance:</label>
                <select
                  id="invite-role-select"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as WorkspaceRole)}
                  className="w-full bg-white border border-gray-250 rounded-lg p-2 font-semibold shadow-4xs"
                >
                  <option value="member">Contributor Level</option>
                  <option value="lead">Lead Supervisor</option>
                  <option value="manager">Manager Operations</option>
                  <option value="director">Director Level</option>
                  <option value="admin">Administrator Override</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-650">Assigned Corporate Division</label>
                <select
                  value={inviteDept}
                  onChange={(e) => setInviteDept(e.target.value)}
                  className="w-full bg-white border border-gray-250 rounded-lg p-2 font-semibold shadow-4xs"
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t text-xs">
              <button 
                type="button" 
                onClick={() => setIsInviteModalOpen(false)}
                className="px-3.5 py-2 bg-white text-gray-700 border border-gray-250 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg shadow-4xs"
              >
                Register & Elevate Member
              </button>
            </div>
          </form>
        </div>
      )}

      {isCreateTeamModalOpen && (
        <div className="fixed inset-0 bg-black/45 flex items-center justify-center z-50 p-4">
          <form 
            id="create-team-modal" 
            onSubmit={handleCreateTeamSubmit}
            className="bg-white border rounded-xl shadow-2xl p-6 max-w-sm w-full space-y-4 animate-scale-up"
          >
            <div className="flex items-center justify-between border-b pb-2 text-slate-800">
              <h3 className="font-bold text-sm">Assemble New Operational Squad</h3>
              <button type="button" onClick={() => setIsCreateTeamModalOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            
            <div className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-650">Squad Visual Identifier / Label</label>
                <input
                  id="team-name-input"
                  type="text"
                  required
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="e.g. High-Pressure Plumping Core"
                  className="w-full bg-white border border-gray-250 rounded-lg p-2 font-semibold shadow-4xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-650">Parent Department Division</label>
                <select
                  value={newTeamDept}
                  onChange={(e) => setNewTeamDept(e.target.value)}
                  className="w-full bg-white border border-gray-250 rounded-lg p-2 font-semibold shadow-4xs"
                  required
                >
                  <option value="">Choose department...</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-650">Squad Supervisor / Lead</label>
                <select
                  value={newTeamLead}
                  onChange={(e) => setNewTeamLead(e.target.value)}
                  className="w-full bg-white border border-gray-250 rounded-lg p-2 font-semibold shadow-4xs"
                >
                  {workspaceMembers.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.role.toUpperCase()})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t text-xs">
              <button 
                type="button" 
                onClick={() => setIsCreateTeamModalOpen(false)}
                className="px-3.5 py-2 bg-white text-gray-700 border border-gray-250 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg shadow-4xs"
              >
                Initialize Squad Structure
              </button>
            </div>
          </form>
        </div>
      )}

      {isCreateDeptModalOpen && (
        <div className="fixed inset-0 bg-black/45 flex items-center justify-center z-50 p-4">
          <form 
            id="create-dept-modal" 
            onSubmit={handleCreateDeptSubmit}
            className="bg-white border rounded-xl shadow-2xl p-6 max-w-sm w-full space-y-4 animate-scale-up"
          >
            <div className="flex items-center justify-between border-b pb-2 text-slate-805">
              <h3 className="font-bold text-sm">Provision Corporate Division</h3>
              <button type="button" onClick={() => setIsCreateDeptModalOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            
            <div className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-650">Division/Department Name</label>
                <input
                  id="dept-name-input"
                  type="text"
                  required
                  value={newDeptName}
                  onChange={(e) => setNewDeptName(e.target.value)}
                  placeholder="e.g. Capital Projects & Audits"
                  className="w-full bg-white border border-gray-250 rounded-lg p-2 font-semibold shadow-4xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-650">General Managing Unit</label>
                <input
                  type="text"
                  required
                  value={newDeptUnit}
                  onChange={(e) => setNewDeptUnit(e.target.value)}
                  placeholder="e.g. Civil Engineering Logistics"
                  className="w-full bg-white border border-gray-250 rounded-lg p-2 font-semibold shadow-3xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-650">Director in Charge</label>
                <select
                  value={newDeptHead}
                  onChange={(e) => setNewDeptHead(e.target.value)}
                  className="w-full bg-white border border-gray-250 rounded-lg p-2 font-semibold shadow-4xs"
                >
                  {workspaceMembers.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t text-xs">
              <button 
                type="button" 
                onClick={() => setIsCreateDeptModalOpen(false)}
                className="px-3.5 py-2 bg-white text-gray-700 border border-gray-250 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg shadow-4xs"
              >
                Deploy Division Framework
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
