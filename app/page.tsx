'use/client'; // Declared client interactivity as this main route coordinates React states, custom dialog modules, and user selections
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
  Plus
} from 'lucide-react';

// Relational entity models and persistence
import { LuTrackDB, generateId } from '../lib/store';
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

export default function Home() {
  // Top-level workspace sets loaded reactively
  const [mounted, setMounted] = useState(false);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  
  // Relational entity databases using lazy initialization to satisfy ESLint rules
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [statuses, setStatuses] = useState<TaskStatus[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [knowledgeDocs, setKnowledgeDocs] = useState<KnowledgeDoc[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Navigation indicators
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks' | 'clients' | 'wiki' | 'ai'>('dashboard');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [selectedProjectFilter, setSelectedProjectFilter] = useState('all');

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
      setTasks(LuTrackDB.getTasks());
      setComments(LuTrackDB.getComments());
      setActivityLogs(LuTrackDB.getActivityLogs());
      setKnowledgeDocs(LuTrackDB.getKnowledgeDocs());
      setNotifications(LuTrackDB.getNotifications());
    }, 0);
    return () => clearTimeout(timer);
  }, []);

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
          setTasks(updatedTasks);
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
    setTasks(LuTrackDB.getTasks());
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

  const handleAddTask = (newTask: Omit<Task, 'id' | 'workspace_id' | 'created_at' | 'updated_at' | 'created_by'>) => {
    const allTasks = LuTrackDB.getTasks();
    const taskId = `tsk-${generateId()}`;
    const item: Task = {
      ...newTask,
      id: taskId,
      workspace_id: activeWorkspace.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: currentMember?.id || 'mem-dang'
    };
    LuTrackDB.saveTasks([item, ...allTasks]);
    
    // Log Activity
    LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'created task blueprint', item.title, 'task');
    reloadSync();
  };

  const handleUpdateTask = (updatedTask: Task) => {
    const allTasks = LuTrackDB.getTasks();
    const updated = allTasks.map(t => t.id === updatedTask.id ? { ...updatedTask, updated_at: new Date().toISOString() } : t);
    LuTrackDB.saveTasks(updated);

    LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'changed task status', updatedTask.title, 'task');
    reloadSync();
  };

  const handleDeleteTask = (id: string) => {
    const allTasks = LuTrackDB.getTasks();
    const taskName = allTasks.find(t => t.id === id)?.title || 'Task';
    const remaining = allTasks.filter(t => t.id !== id);
    LuTrackDB.saveTasks(remaining);

    LuTrackDB.logActivity(activeWorkspace.id, currentMember?.name || 'User', 'archived task registry', taskName, 'task');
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

  return (
    <div id="lutrack-app" className="min-h-screen pl-64 flex flex-col bg-[#FAFAFA] text-[#1A1A1A] antialiased selection:bg-indigo-50 selection:text-indigo-800 transition-all font-sans">
      
      {/* Structural Sidebar Drawer */}
      <Sidebar 
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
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
      />

      {/* Top Navbar Header */}
      <header id="top-navbar" className="h-14 border-b border-gray-200 bg-white sticky top-0 z-20 px-8 flex items-center justify-between shadow-3xs">
        
        {/* Workspace Quick Title Indicator */}
        <div className="flex items-center space-x-2">
          <span className="text-[10px] bg-gray-100 border border-gray-200 py-0.5 px-2 rounded font-bold text-gray-500 font-mono tracking-wider uppercase">
            ROLE: {currentMember?.role.toUpperCase()}
          </span>
          <span className="text-gray-300">/</span>
          <span className="text-xs font-bold text-gray-900 truncate max-w-[180px] font-mono tracking-tight">
            {activeWorkspace.name}
          </span>
        </div>

        {/* Action Widgets Toolbar */}
        <div className="flex items-center gap-4">
          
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
              className="p-1.5 hover:bg-gray-50 border border-gray-200 text-gray-500 hover:text-gray-800 rounded-lg shrink-0 transition relative shadow-3xs"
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
                  <button onClick={() => setIsNotificationOpen(false)} className="text-gray-400 hover:text-gray-600 text-[10px] font-bold uppercase">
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
                              className="text-[9px] text-indigo-700 font-bold hover:underline"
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
          <div className="flex items-center gap-2">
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
          />
        )}

        {activeTab === 'clients' && (
          <ClientCRM 
            clients={scopedClients}
            projects={scopedProjects}
            tasks={scopedTasks}
            members={scopedMembers}
            onAddClient={handleAddClient}
            onAddProject={handleAddProject}
            onDeleteClient={handleDeleteClient}
            onDeleteProject={handleDeleteProject}
          />
        )}

        {activeTab === 'wiki' && (
          <KnowledgeHub 
            docs={scopedKnowledgeDocs}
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

      </main>

      {/* Absolute simple subtle platform footnote - Strict architectural honesty constraint */}
      <footer className="py-6 border-t border-slate-100 bg-white text-center text-[10px] text-slate-400 font-mono">
        LuTrack BOS Platfrom Workspace Instance: {activeWorkspace.id} • User context role authorization: {currentMember?.role}
      </footer>

    </div>
  );
}
