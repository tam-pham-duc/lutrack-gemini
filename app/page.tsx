'use client';

import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Search, 
  Settings, 
  User, 
  Server, 
  Globe, 
  ShieldAlert, 
  Sparkles,
  Inbox,
  X,
  Plus,
  Terminal,
  Activity,
  ChevronRight,
  Shield,
  Clock,
  LayoutDashboard,
  CheckSquare,
  Users as UsersIcon,
  Briefcase
} from 'lucide-react';

// Relational entity models and persistence
import { LuTrackDB, generateId } from '../lib/store';
import { useUnifiedTasks, UnifiedTaskStore } from '../lib/taskStore';
import { 
  Workspace, 
  WorkspaceMember, 
  Client, 
  Project, 
  TaskStatus, 
  Task, 
  Comment, 
  ActivityLog, 
  KnowledgeDoc, 
  Notification,
  WorkspaceRole
} from '../lib/types';
import { cn } from '../lib/utils';

// Core UI blocks
import { Sidebar } from '../components/Sidebar';
import { BentoDashboard } from '../components/BentoDashboard';
import { TaskEngine } from '../components/TaskEngine';
import { ClientCRM } from '../components/ClientCRM';
import { KnowledgeHub } from '../components/KnowledgeHub';
import { WorkspaceAdvisor } from '../components/WorkspaceAdvisor';
import { ProjectOperations } from '../components/ProjectOperations';
import { WorkspaceOperationsCenter } from '../components/WorkspaceOperationsCenter';
import { LandingPage } from '../components/LandingPage';
import { UserProfileSettings } from '../components/UserProfileSettings';

// New High Fidelity Modules
import { 
  ReportingView, 
  MembersCollaborationView, 
  TeamsWorkloadView, 
  RbacSecurityView, 
  SecurityLedgerView, 
  UserTasksView, 
  ProductivityCenter, 
  IntegrationsHub, 
  BillingDesk 
} from '../components/AdditionalViews';

// Dynamic Typography CSS Injections
const getTypographyStyle = (type: string) => {
  switch (type) {
    case 'modern-sans':
      return `
        :root {
          --font-sans-override: var(--font-sans), Inter, sans-serif;
        }
        body, button, select, input, textarea, div, p, span, h1, h2, h3, h4 {
          font-family: var(--font-sans-override) !important;
        }
      `;
    case 'corporate-sans':
      return `
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap');
        :root {
          --font-sans-override: 'IBM Plex Sans', sans-serif;
        }
        body, button, select, input, textarea, div, p, span, h1, h2, h3, h4 {
          font-family: var(--font-sans-override) !important;
          letter-spacing: -0.0125em;
        }
      `;
    case 'technical-mono':
      return `
        :root {
          --font-sans-override: var(--font-mono), 'JetBrains Mono', monospace;
        }
        body, button, select, input, textarea, div, p, span, h1, h2, h3, h4 {
          font-family: var(--font-sans-override) !important;
          letter-spacing: -0.022em;
        }
      `;
    default:
      return '';
  }
};

const getOperationalStyleSheet = (prefs: any) => {
  const isDark = prefs.theme === 'dark';
  const isCompact = prefs.density === 'compact';
  const layout = prefs.layoutStyle;
  
  let styles = '';
  
  if (isDark) {
    styles += `
      /* Dark Theme Global Conversions */
      body, html {
        background-color: #0b0c10 !important;
        color: #e2e8f0 !important;
      }
      #lutrack-app {
        background-color: #0b0c10 !important;
        color: #e2e8f0 !important;
      }
      #main-content-window {
        color: #f1f5f9 !important;
      }
      /* Sidebar overlays */
      #lutrack-sidebar, #sidebar-identity-footer, #sidebar-header {
        background-color: #0e1017 !important;
        border-color: #202436 !important;
        color: #e2e8f0 !important;
      }
      #lutrack-sidebar select, #lutrack-sidebar option {
        background-color: #141724 !important;
        border-color: #272c44 !important;
        color: #e2e8f1 !important;
      }
      #lutrack-sidebar button:hover, #lutrack-sidebar a:hover {
        background-color: #151824 !important;
        color: #ffffff !important;
      }
      /* Top Header Navbar */
      #top-navbar, #top-navbar header, #top-control-navbar {
        background-color: #0e1017 !important;
        border-color: #202436 !important;
        color: #f1f5f9 !important;
      }
      /* Card transformations */
      .bg-white, .bg-slate-50, .bg-[#FAFAFA], .bg-[#fafafa], .bg-slate-50\\/50 {
        background-color: #131622 !important;
        border-color: #21263d !important;
        color: #e2e8f1 !important;
      }
      /* Title and Typography colors */
      h1, h2, h3, h4, h5, h6, .text-gray-900, .text-gray-950, .text-gray-800 {
        color: #ffffff !important;
      }
      p, span, label, .text-gray-600, .text-gray-500, .text-gray-550, .text-gray-700, .text-gray-400 {
        color: #94a3b8 !important;
      }
      /* Inputs & selects */
      input, select, textarea {
        background-color: #181b2a !important;
        border-color: #2b314a !important;
        color: #f1f5f9 !important;
      }
      .divide-y > * {
        border-color: #1f2334 !important;
      }
      .divide-gray-150 > *, .divide-gray-105 > *, .divide-gray-200 > * {
        border-color: #1f2334 !important;
      }
      .border-gray-200, .border-gray-150, .border-gray-100 {
        border-color: #1d2133 !important;
      }
      /* Tables th/tr */
      table th, tr th {
        background-color: #161926 !important;
        color: #94a3b8 !important;
      }
      /* Footer */
      footer {
        background-color: #0c0d12 !important;
        border-top-color: #1f2334 !important;
        color: #475569 !important;
      }
    `;
  }

  if (isCompact) {
    styles += `
      /* High Density Compact Layout spacing overrides */
      #main-content-window {
        padding-top: 1rem !important;
        padding-bottom: 1rem !important;
        gap: 0.75rem !important;
      }
      .p-8 {
        padding: 1rem !important;
      }
      .p-6 {
        padding: 0.75rem !important;
      }
      .p-5 {
        padding: 0.5rem !important;
      }
      .p-4 {
        padding: 0.5rem !important;
      }
      .space-y-6 > :not([hidden]) ~ :not([hidden]) {
        --tw-space-y-reverse: 0;
        margin-top: calc(0.75rem * calc(1 - var(--tw-space-y-reverse))) !important;
        margin-bottom: calc(0.75rem * var(--tw-space-y-reverse)) !important;
      }
      .grid-cols-1, .grid-cols-2, .grid-cols-3, .grid-cols-4 {
        gap: 0.75rem !important;
      }
    `;
  }

  if (layout === 'focus') {
    styles += `
      /* Minimalist Linear Focus Layout styles */
      #top-navbar {
        border-bottom: none !important;
        background: transparent !important;
      }
      #main-content-window {
        max-width: 900px !important;
        margin-left: auto !important;
        margin-right: auto !important;
        padding-left: 2rem !important;
        padding-right: 2rem !important;
      }
      footer {
        display: none !important;
      }
    `;
  }

  // Inject current font family variables
  styles += getTypographyStyle(prefs.typography);

  return styles;
};

export default function Home() {
  // Global preferences load
  const [uxPrefs, setUxPrefs] = useState({
    theme: 'light',
    layoutStyle: 'bento',
    density: 'comfortable',
    typography: 'modern-sans',
    sidebarCollapsed: false,
    sidebarPinned: true,
    contrastMode: 'standard'
  });

  const updateUxPrefs = (newPrefs: Partial<typeof uxPrefs>) => {
    setUxPrefs(prev => {
      const updated = { ...prev, ...newPrefs };
      localStorage.setItem('lutrack_ux_preferences', JSON.stringify(updated));
      return updated;
    });
  };

  // Top-level workspace sets loaded reactively
  const [mounted, setMounted] = useState(false);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [isLandingPage, setIsLandingPage] = useState<boolean>(true);
  
  // Relational entity databases using lazy initialization to satisfy ESLint rules
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [statuses, setStatuses] = useState<TaskStatus[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  
  // Use high-performance central Unified Task Store
  const { tasks, addTask: storeAddTask, updateTask: storeUpdateTask, deleteTask: storeDeleteTask, syncTasks } = useUnifiedTasks();
  
  const [comments, setComments] = useState<Comment[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [knowledgeDocs, setKnowledgeDocs] = useState<KnowledgeDoc[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Navigation indicators
  const [activeTab, setActiveTab] = useState<
    | 'dashboard'
    | 'tasks'
    | 'clients'
    | 'wiki'
    | 'ai'
    | 'projects'
    | 'operations'
    | 'profile-settings'
    | 'reporting'
    | 'members'
    | 'teams'
    | 'rbac'
    | 'audits'
    | 'tasks-assigned'
    | 'productivity'
    | 'integrations'
    | 'security'
    | 'billing'
  >('dashboard');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [selectedProjectFilter, setSelectedProjectFilter] = useState('all');
  
  // Custom Global Command Palette State
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Mount logic to synchronize localStorage state safely on the client
  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
      const ws = LuTrackDB.getWorkspaces();
      setWorkspaces(ws);
      if (ws.length > 0) {
        setActiveWorkspace(ws[0]);
      }
      setMembers(LuTrackDB.getMembers());
      setStatuses(LuTrackDB.getStatuses());
      setClients(LuTrackDB.getClients());
      setProjects(LuTrackDB.getProjects());
      
      const rawTasks = LuTrackDB.getTasks();
      UnifiedTaskStore.initialize(rawTasks);
      
      setComments(LuTrackDB.getComments());
      setActivityLogs(LuTrackDB.getActivityLogs());
      setKnowledgeDocs(LuTrackDB.getKnowledgeDocs());
      setNotifications(LuTrackDB.getNotifications());

      // Safe loading of workspace global preferences
      const savedPrefs = localStorage.getItem('lutrack_ux_preferences');
      if (savedPrefs) {
        try {
          setUxPrefs(JSON.parse(savedPrefs));
        } catch (e) {}
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Keyboard shortcut listeners (Cmd+K / Ctrl+K and /)
  useEffect(() => {
    if (isLandingPage) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName);
      
      // Toggle Command Palette: Cmd + K or Ctrl + K or / (if not typing in input)
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !isInput)) {
        e.preventDefault();
        setCommandPaletteOpen(prev => !prev);
      }

      // Safe Escape Key Handler to Close modals & palette
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
        setIsNotificationOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLandingPage]);

  // Trigger auto refresh from localStorage if active workspace changes
  useEffect(() => {
    if (activeWorkspace) {
      // Safely logs or tracks activity streams locally without direct synchronous updates
    }
  }, [activeWorkspace]);

  // Synchronize statuses with backend server on workspace load
  useEffect(() => {
    if (!activeWorkspace) return;
    
    const fetchServerStatuses = async () => {
      try {
        const res = await fetch(`/api/task-statuses?workspace_id=${activeWorkspace.id}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.statuses) && data.statuses.length > 0) {
          const allStatuses = LuTrackDB.getStatuses();
          const otherWorkspaceStatuses = allStatuses.filter(s => s.workspace_id !== activeWorkspace.id);
          const merged = [...otherWorkspaceStatuses, ...data.statuses];
          LuTrackDB.saveStatuses(merged);
          setStatuses(merged);
        }
      } catch (err) {
        console.error("Failed to sync server statuses:", err);
      }
    };
    
    fetchServerStatuses();
  }, [activeWorkspace]);

  const handleAddStatus = async (name: string, color: string, order: number) => {
    if (!activeWorkspace) return { success: false, error: 'No active workspace selected' };
    try {
      const response = await fetch('/api/task-statuses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          workspace_id: activeWorkspace.id,
          name,
          color,
          order,
        }),
      });
      
      const data = await response.json();
      if (data.success && data.status) {
        const allStatuses = LuTrackDB.getStatuses();
        const updated = [...allStatuses, data.status];
        LuTrackDB.saveStatuses(updated);
        setStatuses(updated);
        
        LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'added custom status', name, 'workspace');
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Failed to create status' };
      }
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const handleUpdateStatus = async (id: string, name: string, color: string, order: number) => {
    if (!activeWorkspace) return { success: false, error: 'No active workspace selected' };
    try {
      const response = await fetch(`/api/task-statuses/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          color,
          order,
        }),
      });
      
      const data = await response.json();
      if (data.success && data.status) {
        const allStatuses = LuTrackDB.getStatuses();
        const updated = allStatuses.map(s => s.id === id ? data.status : s);
        LuTrackDB.saveStatuses(updated);
        setStatuses(updated);
        
        LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'modified task status setting', name, 'workspace');
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Failed to update status' };
      }
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const handleReorderStatuses = async (newOrderedStatuses: TaskStatus[]) => {
    if (!activeWorkspace) return { success: false, error: 'No active workspace selected' };
    try {
      // 1. Instantly merge with other workspace statuses and update local DB + memory state for optimistic feedback
      const allStatuses = LuTrackDB.getStatuses();
      const otherWorkspaceStatuses = allStatuses.filter(s => s.workspace_id !== activeWorkspace.id);
      
      // Map the reordered items and assign clean consecutive indices
      const updatedWorkspaceStatuses = newOrderedStatuses.map((status, idx) => ({
        ...status,
        order: idx
      }));
      
      const merged = [...otherWorkspaceStatuses, ...updatedWorkspaceStatuses];
      LuTrackDB.saveStatuses(merged);
      setStatuses(merged);

      // 2. Perform background write persistence in parallel
      await Promise.all(
        updatedWorkspaceStatuses.map((status) =>
          fetch(`/api/task-statuses/${status.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              order: status.order
            })
          })
        )
      );

      LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'reordered workspace task statuses', 'Status Order', 'workspace');
      return { success: true };
    } catch (err: any) {
      console.error("Failed status reorder save:", err);
      return { success: false, error: err.message };
    }
  };

  const handleDeleteStatus = async (id: string) => {
    if (!activeWorkspace) return { success: false, error: 'No active workspace selected' };
    try {
      const statusToDelete = statuses.find(s => s.id === id);
      const name = statusToDelete?.label || 'status';
      
      const response = await fetch(`/api/task-statuses/${id}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      if (data.success) {
        const allStatuses = LuTrackDB.getStatuses();
        const updatedStatuses = allStatuses.filter(s => s.id !== id);
        LuTrackDB.saveStatuses(updatedStatuses);
        setStatuses(updatedStatuses);
        
        if (data.reassignedTo) {
          const allTasks = LuTrackDB.getTasks();
          const updatedTasks = allTasks.map(t => {
            if (t.workspace_id === activeWorkspace.id && t.status_id === id) {
              return { ...t, status_id: data.reassignedTo };
            }
            return t;
          });
          LuTrackDB.saveTasks(updatedTasks);
          syncTasks(updatedTasks);
        }
        
        LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'removed task status', name, 'workspace');
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Failed to delete status' };
      }
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };


  if (!activeWorkspace) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50/50">
        <div className="text-center space-y-2">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 animate-pulse mx-auto" />
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Assembling workspace configs...</p>
        </div>
      </div>
    );
  }

  // Filter entities according to relational scoped active workspace ID bounds
  const scopedMembers = members.filter(m => m.workspace_id === activeWorkspace.id);
  const currentMember = scopedMembers.find(m => m.user_id === 'user-dang') || scopedMembers[0];
  const scopedStatuses = statuses.filter(s => s.workspace_id === activeWorkspace.id);
  const scopedClients = clients.filter(c => c.workspace_id === activeWorkspace.id);
  const scopedProjects = projects.filter(p => p.workspace_id === activeWorkspace.id);
  const scopedTasks = tasks.filter(t => t.workspace_id === activeWorkspace.id);
  const scopedComments = comments.filter(c => c.workspace_id === activeWorkspace.id);
  const scopedActivityLogs = activityLogs.filter(a => a.workspace_id === activeWorkspace.id);
  const scopedKnowledgeDocs = knowledgeDocs.filter(k => k.workspace_id === activeWorkspace.id);
  const scopedNotifications = notifications.filter(n => n.workspace_id === activeWorkspace.id && n.user_id === currentMember?.id);

  const unreadNotifications = scopedNotifications.filter(n => !n.is_read);

  // Persistence triggers when mutating state values
  const reloadSync = () => {
    setMembers(LuTrackDB.getMembers());
    setStatuses(LuTrackDB.getStatuses());
    setClients(LuTrackDB.getClients());
    setProjects(LuTrackDB.getProjects());
    syncTasks(LuTrackDB.getTasks());
    setComments(LuTrackDB.getComments());
    setActivityLogs(LuTrackDB.getActivityLogs());
    setKnowledgeDocs(LuTrackDB.getKnowledgeDocs());
    setNotifications(LuTrackDB.getNotifications());
  };

  // State Mutators matching specifications
  const handleRoleSwitch = (newRole: WorkspaceRole) => {
    if (!currentMember) return;
    const allMembers = LuTrackDB.getMembers();
    const updated = allMembers.map(m => m.id === currentMember.id ? { ...m, role: newRole } : m);
    LuTrackDB.saveMembers(updated);
    reloadSync();
  };

  const handleUpdateProfile = (updatedMember: WorkspaceMember) => {
    const allMembers = LuTrackDB.getMembers();
    const updated = allMembers.map(m => m.id === updatedMember.id ? updatedMember : m);
    LuTrackDB.saveMembers(updated);
    reloadSync();
  };

  const handleAddTask = (newTask: Omit<Task, 'id' | 'workspace_id' | 'created_at' | 'updated_at' | 'created_by'>) => {
    if (!activeWorkspace) return;
    const taskId = `tsk-${generateId()}`;
    const item: Task = {
      ...newTask,
      id: taskId,
      workspace_id: activeWorkspace.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: currentMember?.id || 'mem-dang'
    };
    storeAddTask(item, () => {
      LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'created task blueprint', item.title, 'task');
    });
    reloadSync();
  };

  const handleUpdateTask = (updatedTask: Task) => {
    if (!activeWorkspace) return;
    storeUpdateTask(updatedTask, () => {
      LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'changed task status', updatedTask.title, 'task');
    });
    reloadSync();
  };

  const handleDeleteTask = (id: string) => {
    if (!activeWorkspace) return;
    const taskName = tasks.find(t => t.id === id)?.title || 'Task';
    storeDeleteTask(id, () => {
      LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'archived task registry', taskName, 'task');
    });
    reloadSync();
  };

  const handleAddComment = (targetId: string, content: string) => {
    const allComments = LuTrackDB.getComments();
    const item: Comment = {
      id: `com-${generateId()}`,
      workspace_id: activeWorkspace.id,
      target_type: 'task',
      target_id: targetId,
      content,
      created_at: new Date().toISOString(),
      created_by_name: currentMember?.name || 'User',
      created_by_avatar: currentMember?.avatar_url,
      created_by: currentMember?.id || 'mem-dang'
    };
    LuTrackDB.saveComments([item, ...allComments]);

    // Send assignment alerts
    const taskTitle = LuTrackDB.getTasks().find(t => t.id === targetId)?.title || 'Task';
    LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'added commentary on', taskTitle, 'task');
    reloadSync();
  };

  const handleAddClient = (name: string, company: string, email: string, phone: string, status: 'active' | 'lead' | 'inactive') => {
    const allClients = LuTrackDB.getClients();
    const item: Client = {
      id: `cl-${generateId()}`,
      workspace_id: activeWorkspace.id,
      name,
      companyName: company,
      email,
      phone,
      status,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: currentMember?.id || 'mem-dang'
    };
    LuTrackDB.saveClients([item, ...allClients]);
    
    LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'onboarded CRM enterprise partner', company, 'client');
    reloadSync();
  };

  const handleAddProject = (name: string, description: string, clientId: string | null, status: Project['status'], budget: number, startDate: string, endDate: string) => {
    const allProjects = LuTrackDB.getProjects();
    const item: Project = {
      id: `pr-${generateId()}`,
      workspace_id: activeWorkspace.id,
      client_id: clientId,
      name,
      description,
      status,
      budget,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: currentMember?.id || 'mem-dang'
    };
    LuTrackDB.saveProjects([item, ...allProjects]);

    LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'assembled project scope', name, 'project');
    reloadSync();
  };

  const handleDeleteClient = (id: string) => {
    const allClients = LuTrackDB.getClients();
    const cName = allClients.find(c => c.id === id)?.companyName || 'Client';
    const remaining = allClients.filter(c => c.id !== id);
    LuTrackDB.saveClients(remaining);

    LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'archived client partner account', cName, 'client');
    reloadSync();
  };

  const handleDeleteProject = (id: string) => {
    const allProjects = LuTrackDB.getProjects();
    const pName = allProjects.find(p => p.id === id)?.name || 'Project';
    const remaining = allProjects.filter(p => p.id !== id);
    LuTrackDB.saveProjects(remaining);

    LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'archived active project queue', pName, 'project');
    reloadSync();
  };

  const handleAddDoc = (title: string, category: string, content: string) => {
    const allDocs = LuTrackDB.getKnowledgeDocs();
    const item: KnowledgeDoc = {
      id: `doc-${generateId()}`,
      workspace_id: activeWorkspace.id,
      title,
      category,
      content,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by_name: currentMember?.name || 'User'
    };
    LuTrackDB.saveKnowledgeDocs([item, ...allDocs]);

    LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'published workspace guideline', title, 'document');
    reloadSync();
  };

  const handleUpdateDoc = (updatedDoc: KnowledgeDoc) => {
    const allDocs = LuTrackDB.getKnowledgeDocs();
    const updated = allDocs.map(d => d.id === updatedDoc.id ? updatedDoc : d);
    LuTrackDB.saveKnowledgeDocs(updated);

    LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'revised SOP parameters for', updatedDoc.title, 'document');
    reloadSync();
  };

  const handleDeleteDoc = (id: string) => {
    const allDocs = LuTrackDB.getKnowledgeDocs();
    const dName = allDocs.find(d => d.id === id)?.title || 'Document';
    const remaining = allDocs.filter(d => d.id !== id);
    LuTrackDB.saveKnowledgeDocs(remaining);

    LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'removed workspace guideline', dName, 'document');
    reloadSync();
  };

  // Dynamic Workspace Import suggests to users by LuTrack AI
  const handleImportWorkflowTemplate = (template: {
    workspaceName: string;
    recommendedProjects: Array<{ name: string; description: string; clientSegment: string }>;
    taskPhases: string[];
  }) => {
    const newWsId = `ws-${generateId()}`;
    const newWs: Workspace = {
      id: newWsId,
      name: template.workspaceName,
      description: `Structured dynamic workspace framework for corporate operations.`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: 'mem-dang'
    };

    // Save workspace
    const allWorkspaces = LuTrackDB.getWorkspaces();
    LuTrackDB.saveWorkspaces([...allWorkspaces, newWs]);

    // Save default status roles for newly created workspace ID
    const sampleStatuses: TaskStatus[] = template.taskPhases.map((phase, idx) => ({
      id: `st-${newWsId}-${idx}`,
      workspace_id: newWsId,
      name: phase.toLowerCase().replace(/\s+/g, '_'),
      label: phase,
      color: idx === 0 ? 'bg-slate-100 text-slate-700' : idx === 1 ? 'bg-blue-105 text-blue-805' : idx === template.taskPhases.length - 1 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800',
      order: idx
    }));
    const allStatuses = LuTrackDB.getStatuses();
    LuTrackDB.saveStatuses([...allStatuses, ...sampleStatuses]);

    // Save projects
    const allProjects = LuTrackDB.getProjects();
    const matchingProjs: Project[] = template.recommendedProjects.map((p, pIdx) => ({
      id: `pr-${newWsId}-${pIdx}`,
      workspace_id: newWsId,
      client_id: null,
      name: p.name,
      description: p.description,
      status: 'planning',
      budget: 200000 + (pIdx * 50000),
      start_date: '2026-06-01',
      end_date: '2026-12-30',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: 'mem-dang'
    }));
    LuTrackDB.saveProjects([...allProjects, ...matchingProjs]);

    // Save developer member within the newly imported workspace
    const allMembers = LuTrackDB.getMembers();
    const newMbr: WorkspaceMember = {
      id: `mem-${newWsId}-dang`,
      workspace_id: newWsId,
      user_id: 'user-dang',
      name: 'Dang Kiem',
      email: 'dangkiem9466@gmail.com',
      role: 'owner',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80'
    };
    LuTrackDB.saveMembers([...allMembers, newMbr]);

    // Instantly focus and synchronize state on imported workspace
    setWorkspaces(LuTrackDB.getWorkspaces());
    setActiveWorkspace(newWs);
    setActiveTab('dashboard');
    reloadSync();
  };

  const handleMarkAsRead = (id: string) => {
    const allNotifications = LuTrackDB.getNotifications();
    const updated = allNotifications.map(n => n.id === id ? { ...n, is_read: true } : n);
    LuTrackDB.saveNotifications(updated);
    reloadSync();
  };

  if (isLandingPage) {
    return (
      <LandingPage 
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onWorkspaceCreated={(newWs) => {
          setWorkspaces(prev => [...prev, newWs]);
          setActiveWorkspace(newWs);
        }}
        onEnterWorkspace={() => {
          setIsLandingPage(false);
          setActiveTab('dashboard');
        }}
        onSelectWorkspace={(ws) => {
          setActiveWorkspace(ws);
          reloadSync();
        }}
      />
    );
  }

  const paddingLeftClass = uxPrefs.sidebarCollapsed ? 'pl-[4.4rem]' : 'pl-64';

  return (
    <div id="lutrack-app" className={cn("min-h-screen flex flex-col bg-[#FAFAFA] text-[#1A1A1A] antialiased selection:bg-indigo-50 selection:text-indigo-800 transition-all duration-300 font-sans", paddingLeftClass)}>
      
      {/* Dynamic Style Sheet Override Engine */}
      <style dangerouslySetInnerHTML={{ __html: getOperationalStyleSheet(uxPrefs) }} />

      {/* Structural Sidebar Drawer */}
      <Sidebar 
        workspaces={workspaces}
        activeWorkspace={activeWorkspace || { id: 'ws-none', name: 'Sandbox Console', description: 'Interactive Workspace', created_at: '', updated_at: '', created_by: '' }}
        onSelectWorkspace={(ws) => {
          setActiveWorkspace(ws);
          reloadSync();
        }}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab as any);
          setIsNotificationOpen(false); // Close other overlays
        }}
        currentMember={currentMember || { name: 'Dang Kiem', email: 'dang@gmail.com', role: 'owner' }}
        onRoleSwitch={handleRoleSwitch}
        allMembersInWorkspace={scopedMembers}
        unreadNotificationsCount={unreadNotifications.length}
        onBackToLanding={() => setIsLandingPage(true)}
        
        sidebarCollapsed={uxPrefs.sidebarCollapsed}
        setSidebarCollapsed={(c) => updateUxPrefs({ sidebarCollapsed: c })}
        sidebarPinned={uxPrefs.sidebarPinned}
        setSidebarPinned={(p) => updateUxPrefs({ sidebarPinned: p })}
      />

      {/* Top Navbar Header */}
      <header id="top-navbar" className="h-14 border-b border-gray-200 bg-white sticky top-0 z-20 px-8 flex items-center justify-between shadow-3xs">
        
        {/* Workspace Quick Title Indicator */}
        <div className="flex items-center space-x-2">
          <span className="text-[10px] bg-gray-100 border border-gray-200 py-0.5 px-2 rounded font-bold text-gray-500 font-mono tracking-wider uppercase">
            ROLE: {currentMember?.role.toUpperCase()}
          </span>
          <span className="text-gray-300">/</span>
          <button 
            onClick={() => setCommandPaletteOpen(true)}
            className="text-xs font-bold text-gray-900 truncate max-w-[180px] font-mono tracking-tight hover:text-indigo-600 transition flex items-center gap-1"
            title="Open command search (Ctrl+K)"
          >
            <span>{activeWorkspace?.name || 'Sandbox Console'}</span>
            <ChevronRight className="h-3 w-3 text-gray-400" />
            <span className="text-[10px] text-gray-400 font-normal lowercase">{activeTab}</span>
          </button>
        </div>

        {/* Action Widgets Toolbar */}
        <div className="flex items-center gap-4">
          
          {/* Actionable Fuzzy Search Command Palette Box Widget */}
          <button 
            onClick={() => setCommandPaletteOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 hover:border-gray-300 bg-gray-50 rounded-lg text-xs text-gray-400 cursor-pointer transition shadow-3xs min-w-[200px]"
            title="Open unified command portal (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5 text-gray-400" />
            <span className="flex-1 text-left font-sans text-[11px]">Command search...</span>
            <kbd className="text-[10px] font-mono bg-white border border-gray-150 px-1.5 py-0.2 rounded text-gray-500">⌘K</kbd>
          </button>

          {/* AI Banner warning notifier */}
          <div className="hidden lg:flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-100 px-3 py-1 rounded-full text-[10px] font-bold select-none uppercase tracking-wide">
            <Sparkles className="h-3 w-3 animate-pulse" />
            BOS AI Advisor Available
          </div>

          {/* Core Notification Bell widget */}
          <div className="relative">
            <button
              id="notification-bell-btn"
              onClick={() => setIsNotificationOpen(!isNotificationOpen)}
              className="p-1.5 hover:bg-gray-50 border border-gray-200 text-gray-500 hover:text-gray-800 rounded-lg shrink-0 transition relative shadow-3xs cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications.length > 0 && (
                <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-rose-600 text-white font-extrabold text-[8px] flex items-center justify-center animate-bounce">
                  {unreadNotifications.length}
                </span>
              )}
            </button>

            {/* Notifications Dropdown Panel */}
            {isNotificationOpen && (
              <div className="absolute right-0 mt-2.5 w-80 bg-white border border-gray-250 rounded-xl shadow-lg z-50 p-4 space-y-3.5 max-h-[380px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <span className="text-xs font-bold text-gray-900 uppercase tracking-tight flex items-center gap-1 font-mono">
                    <Inbox className="h-4 w-4 text-gray-400" /> Notifications Stream
                  </span>
                  <button onClick={() => setIsNotificationOpen(false)} className="text-gray-400 hover:text-gray-600 text-[10px] font-bold uppercase cursor-pointer">
                    Close
                  </button>
                </div>

                <div className="space-y-2.5">
                  {scopedNotifications.length === 0 ? (
                    <p className="text-[11px] text-gray-400 italic text-center py-6">Your operations inbox is empty!</p>
                  ) : (
                    scopedNotifications.map(n => (
                      <div 
                        key={n.id} 
                        className={cn(
                          "p-2.5 rounded-lg border text-xs relative group transition-colors",
                          n.is_read ? 'bg-gray-50/50 border-gray-150 text-gray-500' : 'bg-indigo-50/40 border-indigo-150 text-indigo-905'
                        )}
                      >
                        <p className="font-bold line-clamp-1">{n.title}</p>
                        <p className="text-[11px] mt-0.5 leading-relaxed">{n.content}</p>
                        <div className="flex items-center justify-between mt-2 pt-1 border-t border-gray-100">
                          <span className="text-[9px] text-gray-400 font-mono" suppressHydrationWarning>
                            {new Date(n.created_at).toLocaleDateString('en-US')}
                          </span>
                          {!n.is_read && (
                            <button
                              onClick={() => handleMarkAsRead(n.id)}
                              className="text-[9px] text-indigo-700 font-bold hover:underline cursor-pointer"
                            >
                              Dismiss Action
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="h-6 w-px bg-gray-200" />

          {/* User initials circle */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('profile-settings')}>
            {currentMember?.avatar_url ? (
              <img src={currentMember.avatar_url} className="h-7 w-7 rounded-lg object-cover border border-gray-250 shadow-3xs" />
            ) : (
              <div className="h-7 w-7 rounded-lg bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center uppercase shadow-3xs">
                DK
              </div>
            )}
            <span className="text-xs font-bold text-gray-700 hidden sm:block">
              {currentMember?.name || 'Dang Kiem'}
            </span>
          </div>

        </div>
      </header>

      {/* Main Content Area Portals */}
      <main id="main-content-window" className="flex-1 p-8 max-w-7xl w-full mx-auto space-y-6">
        
        {/* CORE DISPATCHERS */}
        {activeTab === 'dashboard' && (
          <BentoDashboard 
            tasks={scopedTasks}
            projects={scopedProjects}
            clients={scopedClients}
            members={scopedMembers}
            activityLogs={scopedActivityLogs}
            statuses={scopedStatuses}
            onAddTaskClick={() => setActiveTab('tasks')}
            onAddProjectClick={() => setActiveTab('clients')}
            onSelectTab={(tab) => setActiveTab(tab as any)}
            selectedProjectFilter={selectedProjectFilter}
            setSelectedProjectFilter={setSelectedProjectFilter}
            currentMember={currentMember}
          />
        )}

        {activeTab === 'tasks' && (
          <TaskEngine 
            tasks={scopedTasks}
            projects={scopedProjects}
            clients={scopedClients}
            members={scopedMembers}
            statuses={scopedStatuses}
            comments={scopedComments}
            currentMember={currentMember}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onAddComment={handleAddComment}
            onAddStatus={handleAddStatus}
            onUpdateStatus={handleUpdateStatus}
            onDeleteStatus={handleDeleteStatus}
            onReorderStatuses={handleReorderStatuses}
          />
        )}

        {activeTab === 'clients' && (
          <ClientCRM 
            clients={scopedClients}
            projects={scopedProjects}
            tasks={scopedTasks}
            members={scopedMembers}
            currentMember={currentMember}
            onAddClient={handleAddClient}
            onAddProject={handleAddProject}
            onDeleteClient={handleDeleteClient}
            onDeleteProject={handleDeleteProject}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectOperations 
            projects={scopedProjects}
            tasks={scopedTasks}
            clients={scopedClients}
            members={scopedMembers}
            currentMember={currentMember}
            onAddProject={handleAddProject}
            onDeleteProject={handleDeleteProject}
          />
        )}

        {activeTab === 'wiki' && (
          <KnowledgeHub 
            docs={scopedKnowledgeDocs}
            projects={scopedProjects}
            tasks={scopedTasks}
            clients={scopedClients}
            members={scopedMembers}
            currentMember={currentMember}
            onAddDoc={handleAddDoc}
            onUpdateDoc={handleUpdateDoc}
            onDeleteDoc={handleDeleteDoc}
          />
        )}

        {activeTab === 'ai' && (
          <WorkspaceAdvisor 
            activeWorkspaceId={activeWorkspace.id}
            onImportWorkflowTemplate={handleImportWorkflowTemplate}
          />
        )}

        {activeTab === 'operations' && (
          <WorkspaceOperationsCenter 
            activeWorkspace={activeWorkspace}
            currentMember={currentMember}
            allMembers={members}
            projects={scopedProjects}
            tasks={scopedTasks}
            onRefresh={reloadSync}
          />
        )}

        {/* NEW DISPATCHED HIGH-FIDELITY MODULES */}
        {activeTab === 'reporting' && (
          <ReportingView 
            tasks={scopedTasks}
            projects={scopedProjects}
            scopedMembers={scopedMembers}
          />
        )}

        {activeTab === 'members' && (
          <MembersCollaborationView 
            activeWorkspace={activeWorkspace}
            scopedMembers={scopedMembers}
            onRefresh={reloadSync}
          />
        )}

        {activeTab === 'teams' && (
          <TeamsWorkloadView 
            activeWorkspace={activeWorkspace}
          />
        )}

        {activeTab === 'rbac' && (
          <RbacSecurityView 
            activeWorkspace={activeWorkspace}
          />
        )}

        {activeTab === 'audits' && (
          <SecurityLedgerView 
            activeWorkspace={activeWorkspace}
          />
        )}

        {activeTab === 'tasks-assigned' && (
          <UserTasksView 
            tasks={tasks}
            projects={projects}
            onUpdateTask={handleUpdateTask}
          />
        )}

        {activeTab === 'productivity' && (
          <ProductivityCenter 
            activeWorkspace={activeWorkspace}
          />
        )}

        {/* SYSTEM REDIRECT DISPATCH TO USERPROFILESETTINGS FOR CONSOLIDATED CODE QUALITY */}
        {(activeTab === 'profile-settings' || activeTab === 'integrations' || activeTab === 'billing' || activeTab === 'security') && (
          <UserProfileSettings 
            initialTab={
              activeTab === 'integrations' 
                ? 'workspaces' 
                : (activeTab === 'billing' 
                    ? 'preferences' 
                    : (activeTab === 'security'
                        ? 'security'
                        : 'profile'))
            }
            activeWorkspace={activeWorkspace}
            currentMember={currentMember}
            allWorkspaces={workspaces}
            allTasks={tasks}
            allProjects={projects}
            scopedMembers={scopedMembers}
            onUpdateProfile={handleUpdateProfile}
            onSelectWorkspace={(ws) => {
              setActiveWorkspace(ws);
              reloadSync();
            }}
            onRoleSwitch={handleRoleSwitch}
            uxPrefs={uxPrefs}
            onUpdateUxPrefs={updateUxPrefs}
          />
        )}

      </main>

      {/* Global Command Palette fuzzy finder Center */}
      <CommandPalette 
        isOpen={commandPaletteOpen} 
        onClose={() => setCommandPaletteOpen(false)} 
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={(ws) => {
          setActiveWorkspace(ws);
          reloadSync();
        }}
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab as any)}
        tasks={scopedTasks}
        projects={scopedProjects}
        currentMember={currentMember}
        uxPrefs={uxPrefs}
      />

      {/* Absolute simple subtle platform footnote - Strict architectural honesty constraint */}
      <footer className="py-6 border-t border-slate-100 bg-white text-center text-[10px] text-slate-400 font-mono shrink-0">
        LuTrack BOS Platfrom Workspace Instance: {activeWorkspace?.id} • User context role authorization: {currentMember?.role}
      </footer>

    </div>
  );
}

// SUBCOMPONENT: THE GLOBAL FUZZY COMMAND PALETTE (Command Center)
interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  onSelectWorkspace: (ws: Workspace) => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  tasks: Task[];
  projects: Project[];
  currentMember: WorkspaceMember | null;
  uxPrefs: any;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  workspaces,
  activeWorkspace,
  onSelectWorkspace,
  activeTab,
  onSelectTab,
  tasks,
  projects,
  currentMember,
  uxPrefs
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Pure state tracking to handle query and opening changes efficiently
  const [prevQuery, setPrevQuery] = useState(query);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (query !== prevQuery || isOpen !== prevIsOpen) {
    setPrevQuery(query);
    setPrevIsOpen(isOpen);
    setSelectedIndex(0);
  }

  if (!isOpen) return null;

  // Unified items structure
  const navigationItems = [
    { type: 'page', label: 'Overview Dashboard', value: 'dashboard', shortcut: 'G · D', desc: 'Central performance workspace indicators' },
    { type: 'page', label: 'Execution Engine', value: 'tasks', shortcut: 'G · T', desc: 'Manage boards, statuses, task arrays' },
    { type: 'page', label: 'Client CRM Gate', value: 'clients', shortcut: 'G · C', desc: 'Manage client relationship profiles' },
    { type: 'page', label: 'Project Operations matrix', value: 'projects', shortcut: 'G · P', desc: 'View SLA objectives & budgets' },
    { type: 'page', label: 'Knowledge Hub Documents', value: 'wiki', shortcut: 'G · K', desc: 'Shared guidelines and SOP wiki articles' },
    { type: 'page', label: 'SLA Analytics Desk', value: 'reporting', shortcut: 'G · R', desc: 'Financial charts and audit logs' },
    { type: 'page', label: 'BOS AI Co-pilot', value: 'ai', shortcut: 'G · A', desc: 'Interactive workflow builder & analyzer' },
    { type: 'page', label: 'Workspace Governance Operations', value: 'operations', shortcut: 'G · O', desc: 'Roles, departments and settings governance' },
    { type: 'page', label: 'My Personal Task Inbox', value: 'tasks-assigned', shortcut: 'G · I', desc: 'Task items assigned directly to you' },
    { type: 'page', label: 'Cognitive Focus Clock timer', value: 'productivity', shortcut: 'G · F', desc: 'Focus sprints and audio waveforms' },
    { type: 'page', label: 'Staff Directory roster', value: 'members', shortcut: 'G · M', desc: 'Team members and invitation link desk' },
    { type: 'page', label: 'Workstation Customization configuration', value: 'billing', shortcut: 'P · P', desc: 'Themes, density, typography and billing desks' }
  ];

  const matchedWorkspaces = workspaces.map(ws => ({
    type: 'workspace',
    label: `🏢 Switch to: ${ws.name}`,
    value: ws,
    shortcut: 'W',
    desc: ws.description
  }));

  const matchedProjects = projects.map(p => ({
    type: 'project',
    label: `SLA Project: ${p.name}`,
    value: 'projects',
    shortcut: 'P',
    desc: p.description
  }));

  const matchedTasks = tasks.map(t => ({
    type: 'task',
    label: `Task: ${t.title}`,
    value: 'tasks',
    shortcut: 'T',
    desc: `Status: ${t.status || 'todo'} | Priority: ${t.priority || 'medium'}`
  }));

  // Consolidate list and filter
  const allItems = [...navigationItems, ...matchedWorkspaces, ...matchedProjects, ...matchedTasks];
  
  const filtered = allItems.filter(item => {
    return (
      item.label.toLowerCase().includes(query.toLowerCase()) ||
      item.desc?.toLowerCase().includes(query.toLowerCase())
    );
  }).slice(0, 8); // Limits results to 8 to avoid vertical scrolling overflow

  const handleSelect = (item: typeof allItems[0]) => {
    if (item.type === 'page') {
      onSelectTab(item.value as string);
    } else if (item.type === 'workspace') {
      onSelectWorkspace(item.value as Workspace);
    } else if (item.type === 'project' || item.type === 'task') {
      onSelectTab(item.value as string);
    }
    onClose();
  };

  // Keyboard navigation inside Fuzzy finder
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        handleSelect(filtered[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const isDark = uxPrefs.theme === 'dark';

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-start justify-center pt-[12vh] z-50">
      <div 
        onKeyDown={handleKeyDown}
        className={cn(
          "w-full max-w-lg rounded-xl shadow-2xl border flex flex-col overflow-hidden transition-all animate-in fade-in zoom-in-95 duration-150",
          isDark ? "bg-[#101424] border-gray-700" : "bg-white border-gray-250"
        )}
      >
        {/* Search Input block */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 bg-slate-50/50">
          <Search className="h-4.5 w-4.5 text-gray-400 shrink-0" />
          <input
            autoFocus
            type="text"
            className="w-full bg-transparent border-none text-xs focus:ring-0 outline-none text-slate-800 placeholder-slate-400 font-medium"
            placeholder="Search commands, project SLAs, workstation directories..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button 
            onClick={onClose}
            className="p-1 hover:bg-slate-150 rounded text-gray-400 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Dynamic results dropdown list */}
        <div className="p-2 max-h-[340px] overflow-y-auto divide-y divide-gray-100/50">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-[11px] text-gray-400 font-mono">
              ⚡ No operational matches found for &quot;{query}&quot;
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={idx}
                  onClick={() => handleSelect(item)}
                  className={cn(
                    "flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs cursor-pointer transition-colors text-left",
                    isSelected 
                      ? "bg-indigo-600 text-white" 
                      : (isDark ? "text-slate-300 hover:bg-slate-800" : "text-gray-700 hover:bg-slate-50")
                  )}
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-bold truncate">{item.label}</p>
                    <p className={cn("text-[9.5px] truncate mt-0.5 font-normal", isSelected ? "text-indigo-100" : "text-gray-400")}>
                      {item.desc}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={cn(
                      "text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase",
                      isSelected ? "bg-indigo-700 text-indigo-50" : "bg-slate-100 text-slate-500"
                    )}>
                      {item.type}
                    </span>
                    {item.shortcut && (
                      <kbd className={cn(
                        "text-[9px] font-mono font-bold px-1.5 py-0.2 rounded hidden sm:inline-block",
                        isSelected ? "bg-indigo-700 text-indigo-100 border border-indigo-500" : "bg-white border border-gray-200 text-gray-400 shadow-3xs"
                      )}>
                        {item.shortcut}
                      </kbd>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Workspace Footer instruction desk */}
        <div className="px-4 py-2 bg-slate-50 border-t border-gray-150 flex items-center justify-between text-[10px] text-gray-400 font-mono">
          <div className="flex items-center gap-2">
            <span>↑↓ Navigate</span>
            <span>↵ Enter</span>
            <span>Esc close</span>
          </div>
          <span>LuTrack Operating Search Engine</span>
        </div>
      </div>
    </div>
  );
};
