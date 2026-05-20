'use client';

import React, { useState, useMemo } from 'react';
import { 
  User, 
  UserCheck, 
  Shield, 
  ShieldCheck, 
  Lock, 
  Bell, 
  Key, 
  Sparkles, 
  Smartphone, 
  Laptop, 
  MapPin, 
  Clock, 
  Check, 
  Briefcase, 
  CheckCircle2, 
  X, 
  ChevronRight, 
  Sliders, 
  SlidersHorizontal,
  Activity, 
  AlertCircle, 
  Inbox, 
  RefreshCw, 
  Eye, 
  EyeOff, 
  Search,
  Grid,
  TrendingUp,
  Award,
  Zap,
  CheckSquare,
  Building,
  KeyRound,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Workspace, WorkspaceMember, WorkspaceRole, Task, Project } from '../lib/types';
import { cn } from '../lib/utils';
import { LuTrackDB } from '../lib/store';

// Extend the Member type locally to include full enterprise scope as requested
interface ExtendedMember extends WorkspaceMember {
  displayName?: string;
  operationalTitle?: string;
  department?: string;
  timezone?: string;
  language?: string;
  region?: string;
  phone?: string;
  expertiseTags?: string[];
  orgUnit?: string;
  reportingStructure?: string;
  operationalStatus?: 'Active Ops' | 'Focus Mode' | 'Away' | 'In Meeting';
}

interface UserProfileSettingsProps {
  activeWorkspace: Workspace;
  currentMember: WorkspaceMember;
  allWorkspaces: Workspace[];
  allTasks: Task[];
  allProjects: Project[];
  scopedMembers: WorkspaceMember[];
  onUpdateProfile: (updated: WorkspaceMember) => void;
  onSelectWorkspace: (ws: Workspace) => void;
  onRoleSwitch: (role: WorkspaceRole) => void;
  uxPrefs?: any;
  onUpdateUxPrefs?: (updated: any) => void;
  initialTab?: 'profile' | 'security' | 'notifications' | 'ai' | 'workspaces' | 'preferences' | 'activity' | 'sessions';
}

export const UserProfileSettings: React.FC<UserProfileSettingsProps> = ({
  activeWorkspace,
  currentMember,
  allWorkspaces,
  allTasks,
  allProjects,
  scopedMembers,
  onUpdateProfile,
  onSelectWorkspace,
  onRoleSwitch,
  uxPrefs,
  onUpdateUxPrefs,
  initialTab
}) => {
  // Category tabs for vertical section selection with standard functional synchronization
  const [prevInitialTab, setPrevInitialTab] = useState(initialTab);
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications' | 'ai' | 'workspaces' | 'preferences' | 'activity' | 'sessions'>(initialTab || 'profile');

  if (initialTab !== prevInitialTab) {
    setPrevInitialTab(initialTab);
    setActiveTab(initialTab || 'profile');
  }
  
  // High fidelity states with fallback configurations matching premium enterprise credentials
  const [personalInfo, setPersonalInfo] = useState<ExtendedMember>({
    ...currentMember,
    displayName: currentMember.name.split(' ')[0] || 'DK',
    operationalTitle: (currentMember as any).operationalTitle || 'Principal Enterprise SaaS Architect',
    department: (currentMember as any).department || 'Identity Governance & Systems',
    timezone: (currentMember as any).timezone || 'GMT +07:00 (Asia/Bangkok)',
    language: (currentMember as any).language || 'English (US)',
    region: (currentMember as any).region || 'Asia Pacific (APAC)',
    phone: (currentMember as any).phone || '+84 (90) 555-1200',
    expertiseTags: (currentMember as any).expertiseTags || ['SaaS Architecture', 'Identity Security', 'Governance Automation', 'BOS System Control'],
    orgUnit: (currentMember as any).orgUnit || 'Apex Systems BOS Team 1',
    reportingStructure: (currentMember as any).reportingStructure || 'Board of Executive Steering & COO',
    operationalStatus: (currentMember as any).operationalStatus || 'Active Ops'
  });

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Security Management configurations
  const [emailInput, setEmailInput] = useState(personalInfo.email);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mfaEnabled, setMfaEnabled] = useState(true);
  const [showQr, setShowQr] = useState(false);
  const [showPasswordRaw, setShowPasswordRaw] = useState(false);
  const [securityStatus, setSecurityStatus] = useState<'High Sec' | 'Actions Required'>('High Sec');

  // Notification matrix preferences
  const [notificationsConfig, setNotificationsConfig] = useState({
    // Execution Alerts
    taskAssignment: { inapp: true, email: true, push: false, digest: false, critical: true },
    overdueAlert: { inapp: true, email: true, push: true, digest: false, critical: true },
    milestoneChange: { inapp: true, email: false, push: false, digest: true, critical: false },
    dependencyConflict: { inapp: true, email: true, push: true, digest: false, critical: true },
    
    // CRM Alerts
    clientActivity: { inapp: true, email: false, push: false, digest: true, critical: false },
    contractUpdate: { inapp: true, email: true, push: false, digest: false, critical: true },
    accountEscalation: { inapp: true, email: true, push: true, digest: false, critical: true },
    
    // Knowledge SOP Alerts
    sopApprovals: { inapp: true, email: true, push: false, digest: false, critical: true },
    staleDocs: { inapp: false, email: false, push: false, digest: true, critical: false },
  });

  // AI personalizations preference states
  const [aiSettings, setAiSettings] = useState({
    copilotBehavior: 'Analytical Agent', // 'Analytical Agent' | 'Passive Advisor' | 'Proactive Automator'
    recommendationTuning: 'High Precision Operations',
    workflowIntelligenceFreq: 'Realtime Execution Streams',
    aiDigestFrequency: 'Daily Summary',
    automationPermissions: true,
    notificationPriority: 'Filter Noise Auto'
  });

  // Workspace settings & Preferences
  const [layoutPreferences, setLayoutPreferences] = useState({
    density: 'compact' as 'compact' | 'comfortable',
    defaultProjectView: 'List View',
    taskViewPreference: 'Kanban Column Board',
    keyboardShortcutsEnabled: true,
    presetPreference: 'Operational Control Room'
  });

  // Device & Sessions simulation state
  const [sessions, setSessions] = useState([
    { id: 'sess-1', device: 'MacBook Pro 15"', browser: 'Chrome Desktop (v124)', location: 'Bangkok, Thailand', ip: '171.96.223.40', active: true, duration: 'Current Interactive Session' },
    { id: 'sess-2', device: 'iPhone 15 Pro Max', browser: 'BOS Mobile Native (v2.8)', location: 'Hanoi, Vietnam', ip: '27.72.102.15', active: false, duration: 'Authorized 4 hours ago' },
    { id: 'sess-3', device: 'Linux Workstation', browser: 'Safari Desktop on iPadOS', location: 'Singapore Hub', ip: '52.77.21.119', active: false, duration: 'Authorized 2 days ago' }
  ]);

  // Drawer toggles
  const [activeDrawer, setActiveDrawer] = useState<'workspaces' | 'securityLogs' | 'aiSettings' | 'notifications' | 'analytics' | null>(null);

  // Track simulated security events
  const [securityLogs] = useState([
    { eventName: 'Authorized Device Access', ip: '171.96.223.40', date: '2026-05-20T08:12:10Z', status: 'Approved' },
    { eventName: 'Password Integrity Attestation Verified', ip: 'System Core API', date: '2026-05-18T14:48:33Z', status: 'Success' },
    { eventName: 'MFA Credential Authenticated', ip: '171.96.223.40', date: '2026-05-19T09:02:15Z', status: 'Success' },
    { eventName: 'JWT Authorization Refreshed', ip: 'Gateway API Proxy', date: '2026-05-20T01:30:00Z', status: 'Automated' },
    { eventName: 'Workspace Identity Schema Audit', ip: 'RBAC Controller', date: '2026-05-15T18:22:11Z', status: 'Compliant' }
  ]);

  // Handle Profile Update Saving
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      onUpdateProfile({
        ...currentMember,
        name: personalInfo.name,
        email: emailInput,
        avatar_url: personalInfo.avatar_url
      });
      
      // Update custom extended values in state nicely
      setPersonalInfo(prev => ({
        ...prev,
        email: emailInput
      }));
      
      setSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);

      // Log action to activity streams representatively
      LuTrackDB.logActivity(
        activeWorkspace.id, 
        personalInfo.name, 
        'modified professional identity metadata', 
        personalInfo.operationalTitle || 'Enterprise Profile', 
        'workspace'
      );
    }, 800);
  };

  // Switch workspace function
  const handleSwitchWorkspace = (ws: Workspace) => {
    onSelectWorkspace(ws);
  };

  // Revoke device session
  const handleRevokeSession = (sessId: string) => {
    setSessions(prev => prev.filter(s => s.id !== sessId));
    LuTrackDB.logActivity(activeWorkspace.id, personalInfo.name, 'revoked authorized active device token', sessId, 'workspace');
  };

  // Calculation metrics
  const activeTasksCount = useMemo(() => {
    return allTasks.filter(t => t.assignee_ids.includes(currentMember.id)).length;
  }, [allTasks, currentMember.id]);

  const completedTasksCount = useMemo(() => {
    return allTasks.filter(t => t.assignee_ids.includes(currentMember.id) && t.status_id.includes('complete')).length;
  }, [allTasks, currentMember.id]);

  return (
    <div className={cn(
      "space-y-6 select-none",
      layoutPreferences.density === 'compact' ? 'space-y-4 text-xs' : 'space-y-6 text-sm'
    )}>
      
      {/* SECTION 1 — PROFILE COMMAND HEADER */}
      <div id="profile-command-header" className="bg-white border border-gray-200 rounded-xl p-6 shadow-3xs relative overflow-hidden">
        <div className="absolute right-0 top-0 h-full w-1/3 bg-radial from-indigo-50/40 via-transparent to-transparent pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative group">
              {personalInfo.avatar_url ? (
                <img 
                  id="profile-lg-avatar"
                  src={personalInfo.avatar_url} 
                  alt={personalInfo.name} 
                  className="h-20 w-20 rounded-xl border border-gray-200 shadow-3xs object-cover" 
                />
              ) : (
                <div className="h-20 w-20 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-2xl uppercase border border-indigo-200 shadow-3xs">
                  {personalInfo.name.substring(0, 2)}
                </div>
              )}
              <span className="absolute -bottom-1.5 -right-1.5 bg-emerald-500 text-white rounded-full p-1 border-2 border-white shadow-3xs">
                <span className="block h-2.5 w-2.5 rounded-full bg-white animate-ping" />
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-gray-900 tracking-tight font-sans">
                  {personalInfo.name}
                </h1>
                <span className="px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 rounded-md tracking-wide uppercase font-mono">
                  {personalInfo.operationalStatus}
                </span>
                <span className="px-2.5 py-0.5 text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-150 rounded-md tracking-wide uppercase font-mono">
                  RBAC: {personalInfo.role}
                </span>
              </div>
              <p className="text-sm font-semibold text-gray-700 font-mono">
                {personalInfo.operationalTitle}
              </p>
              <div className="flex items-center gap-2.5 text-xs text-gray-500 font-medium">
                <span className="flex items-center gap-1">
                  <Building className="h-3.5 w-3.5 text-gray-400" /> {personalInfo.department}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-gray-400" /> {personalInfo.region}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 md:self-center">
            <button 
              id="header-tab-profile" 
              onClick={() => setActiveTab('profile')} 
              className={cn("px-3.5 py-2 font-bold rounded-lg border transition text-xs shadow-3xs cursor-pointer", activeTab === 'profile' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50')}
            >
              Identity Info
            </button>
            <button 
              id="header-tab-security" 
              onClick={() => setActiveTab('security')} 
              className={cn("px-3.5 py-2 font-bold rounded-lg border transition text-xs shadow-3xs cursor-pointer", activeTab === 'security' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50')}
            >
              Security Settings
            </button>
            <button 
              id="header-tab-notifications" 
              onClick={() => setActiveTab('notifications')} 
              className={cn("px-3.5 py-2 font-bold rounded-lg border transition text-xs shadow-3xs cursor-pointer", activeTab === 'notifications' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50')}
            >
              Notifications Mod
            </button>
            <button 
              id="header-tab-ai" 
              onClick={() => setActiveTab('ai')} 
              className={cn("px-3.5 py-2 font-bold rounded-lg border transition text-xs shadow-3xs cursor-pointer", activeTab === 'ai' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50')}
            >
              AI Preferences
            </button>
          </div>
        </div>

        {/* Quick Summary Grid Bar info */}
        <div className="mt-6 pt-5 border-t border-gray-100 flex flex-wrap items-center gap-6 justify-between text-xs text-gray-500 font-medium font-mono">
          <div className="flex items-center gap-1.5 bg-[#FAFAFA] border border-gray-150 py-1.5 px-3 rounded-lg">
            <span className="font-bold text-gray-800">Current Workspace Focus:</span>
            <span className="text-indigo-600 font-bold">{activeWorkspace.name}</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-1.5">
              <span>Tenant Collaboration Index:</span>
              <span className="text-emerald-600 font-extrabold text-sm flex items-center gap-0.5">
                94% <Award className="h-3.5 w-3.5" />
              </span>
            </div>
            <span>•</span>
            <div>
              <span>Assigned Active Responsibilities:</span>
              <span className="text-gray-900 font-extrabold ml-1.5 text-sm">{activeTasksCount} tasks</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2 — USER OPERATIONAL SUMMARY */}
      <div id="user-operational-summary" className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
        <div className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-3xs hover:border-indigo-300 transition-all">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">Active Projects</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-bold text-gray-950 font-sans">{allProjects.length}</span>
            <span className="text-[10px] text-indigo-600 font-bold font-mono">Operations</span>
          </div>
          <div className="h-1 bg-gray-100 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full" style={{ width: '60%' }} />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-3xs hover:border-indigo-300 transition-all">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">Assigned Tasks</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-bold text-gray-950 font-sans">{activeTasksCount}</span>
            <span className="text-[10px] text-amber-600 font-bold font-mono">Throughput</span>
          </div>
          <div className="h-1 bg-gray-100 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full" style={{ width: '45%' }} />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-3xs hover:border-indigo-300 transition-all">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">Completed Workflows</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-bold text-gray-950 font-sans">{completedTasksCount}</span>
            <span className="text-[10px] text-emerald-600 font-bold font-mono">SLA Score</span>
          </div>
          <div className="h-1 bg-gray-100 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: '80%' }} />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-3xs hover:border-indigo-300 transition-all">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">AI Execution Rate</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-bold text-gray-950 font-sans">88%</span>
            <span className="text-[10px] text-purple-600 font-bold font-mono">AI Tuning</span>
          </div>
          <div className="h-1 bg-gray-100 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-purple-500 rounded-full" style={{ width: '88%' }} />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-3xs hover:border-indigo-300 transition-all col-span-2 md:col-span-1">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">Access Status</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xs font-bold text-gray-800 font-mono">Compliant System</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          <button 
            onClick={() => setActiveDrawer('analytics')}
            className="text-[9px] text-indigo-700 font-bold hover:underline block mt-2 text-left"
          >
            Explore Performance Logs →
          </button>
        </div>
      </div>

      {/* Main Settings Panel Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Navigation Sidebar Subgroup */}
        <div className="lg:col-span-3 bg-white border border-gray-200 rounded-xl p-4 shadow-3xs space-y-1.5 sticky top-20">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-3 px-2 font-mono">
            Identity Settings Control
          </p>
          
          <button
            onClick={() => setActiveTab('profile')}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold border transition text-left cursor-pointer",
              activeTab === 'profile'
                ? "bg-slate-50 border-gray-200 text-indigo-650"
                : "border-transparent text-gray-600 hover:bg-slate-50 hover:text-gray-900"
            )}
          >
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span>Identity Profile</span>
            </div>
            <ChevronRight className="h-3 w-3 opacity-60" />
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold border transition text-left cursor-pointer",
              activeTab === 'security'
                ? "bg-slate-50 border-gray-200 text-indigo-650"
                : "border-transparent text-gray-600 hover:bg-slate-50 hover:text-gray-900"
            )}
          >
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4" />
              <span>Security Center</span>
            </div>
            <ChevronRight className="h-3 w-3 opacity-60" />
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold border transition text-left cursor-pointer",
              activeTab === 'notifications'
                ? "bg-slate-50 border-gray-200 text-indigo-650"
                : "border-transparent text-gray-600 hover:bg-slate-50 hover:text-gray-900"
            )}
          >
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              <span>Notification Governance</span>
            </div>
            <ChevronRight className="h-3 w-3 opacity-60" />
          </button>

          <button
            onClick={() => setActiveTab('ai')}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold border transition text-left cursor-pointer",
              activeTab === 'ai'
                ? "bg-slate-50 border-gray-200 text-indigo-650"
                : "border-transparent text-gray-600 hover:bg-slate-50 hover:text-gray-900"
            )}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>BOS AI Preference</span>
            </div>
            <ChevronRight className="h-3 w-3 opacity-60" />
          </button>

          <button
            onClick={() => setActiveTab('workspaces')}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold border transition text-left cursor-pointer",
              activeTab === 'workspaces'
                ? "bg-slate-50 border-gray-200 text-indigo-650"
                : "border-transparent text-gray-600 hover:bg-slate-50 hover:text-gray-900"
            )}
          >
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              <span>Workspace Participation</span>
            </div>
            <ChevronRight className="h-3 w-3 opacity-60" />
          </button>

          <button
            onClick={() => setActiveTab('preferences')}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold border transition text-left cursor-pointer",
              activeTab === 'preferences'
                ? "bg-slate-50 border-gray-200 text-indigo-650"
                : "border-transparent text-gray-600 hover:bg-slate-50 hover:text-gray-900"
            )}
          >
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" />
              <span>Execution Preferences</span>
            </div>
            <ChevronRight className="h-3 w-3 opacity-60" />
          </button>

          <button
            onClick={() => setActiveTab('activity')}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold border transition text-left cursor-pointer",
              activeTab === 'activity'
                ? "bg-slate-50 border-gray-200 text-indigo-650"
                : "border-transparent text-gray-600 hover:bg-slate-50 hover:text-gray-900"
            )}
          >
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              <span>Activity Timeline</span>
            </div>
            <ChevronRight className="h-3 w-3 opacity-60" />
          </button>

          <button
            onClick={() => setActiveTab('sessions')}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold border transition text-left cursor-pointer",
              activeTab === 'sessions'
                ? "bg-slate-50 border-gray-200 text-indigo-650"
                : "border-transparent text-gray-600 hover:bg-slate-50 hover:text-gray-900"
            )}
          >
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4" />
              <span>Session Governance</span>
            </div>
            <span className="text-[9px] bg-indigo-100 text-indigo-700 px-1.5 py-0.2 rounded font-mono font-bold">
              {sessions.length}
            </span>
          </button>

          <div className="h-px bg-gray-150 my-3" />

          {/* Quick Actions widget block */}
          <div className="bg-[#FAFAFA] p-3 rounded-lg border border-gray-150 space-y-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-mono">Governance Shortcuts</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button onClick={() => setActiveDrawer('workspaces')} className="text-[10px] text-gray-600 bg-white border border-gray-200 p-1.5 rounded text-left hover:bg-gray-50 hover:text-indigo-600 font-semibold cursor-pointer">
                🏢 Workspaces
              </button>
              <button onClick={() => setActiveDrawer('securityLogs')} className="text-[10px] text-gray-600 bg-white border border-gray-200 p-1.5 rounded text-left hover:bg-gray-50 hover:text-rose-600 font-semibold cursor-pointer">
                🛡️ Audit Logs
              </button>
              <button onClick={() => setActiveDrawer('aiSettings')} className="text-[10px] text-gray-600 bg-white border border-gray-200 p-1.5 rounded text-left hover:bg-gray-50 hover:text-emerald-600 font-semibold cursor-pointer">
                🤖 AI Tuning
              </button>
              <button onClick={() => setActiveDrawer('notifications')} className="text-[10px] text-gray-600 bg-white border border-gray-200 p-1.5 rounded text-left hover:bg-gray-50 hover:text-indigo-600 font-semibold cursor-pointer">
                📬 Alerts Mat
              </button>
            </div>
            <button 
              onClick={() => setActiveDrawer('analytics')}
              className="text-[9px] text-indigo-700 font-bold block hover:underline"
            >
              📊 System Task Workload Map
            </button>
          </div>
        </div>

        {/* Form panel category */}
        <div className="lg:col-span-9 bg-white border border-gray-200 rounded-xl p-6 shadow-3xs">
          
          <AnimatePresence mode="wait">
            
            {/* PROFILE IDENTITY CENTER Tab */}
            {activeTab === 'profile' && (
              <motion.div 
                key="tab-profile"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-base font-bold text-gray-900 font-sans tracking-tight">Identity & Professional Context</h2>
                  <p className="text-xs text-gray-400 mt-1">Audit and customize personal branding metadata inside the LuTrack enterprise matrix.</p>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* A. PERSONAL INFORMATION */}
                    <div className="space-y-3.5">
                      <h3 className="text-xs font-bold text-gray-800 uppercase tracking-widest font-mono pb-1 border-b border-gray-100 flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-gray-400" /> A. Personal Information
                      </h3>
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Full Name</label>
                        <input
                          type="text"
                          required
                          value={personalInfo.name}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, name: e.target.value })}
                          className="w-full bg-[#FAFAFA] border border-gray-200 font-medium py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Display Initials / Name</label>
                        <input
                          type="text"
                          required
                          value={personalInfo.displayName}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, displayName: e.target.value })}
                          className="w-full bg-[#FAFAFA] border border-gray-200 font-medium py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Primary Business Email</label>
                        <input
                          type="email"
                          required
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          className="w-full bg-[#FAFAFA] border border-gray-200 font-medium py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Personal Contact Phone</label>
                        <input
                          type="text"
                          value={personalInfo.phone}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                          className="w-full bg-[#FAFAFA] border border-gray-200 font-medium py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Avatar Image URL (HTTPS)</label>
                        <input
                          type="text"
                          value={personalInfo.avatar_url}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, avatar_url: e.target.value })}
                          className="w-full bg-[#FAFAFA] border border-gray-200 font-medium py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    {/* B. PROFESSIONAL CONTEXT */}
                    <div className="space-y-3.5">
                      <h3 className="text-xs font-bold text-gray-800 uppercase tracking-widest font-mono pb-1 border-b border-gray-100 flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5 text-gray-400" /> B. Professional Context
                      </h3>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Operational Title</label>
                        <input
                          type="text"
                          value={personalInfo.operationalTitle}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, operationalTitle: e.target.value })}
                          className="w-full bg-[#FAFAFA] border border-gray-200 font-medium py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Department Mapping</label>
                        <input
                          type="text"
                          value={personalInfo.department}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, department: e.target.value })}
                          className="w-full bg-[#FAFAFA] border border-gray-200 font-medium py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Language</label>
                          <input
                            type="text"
                            value={personalInfo.language}
                            onChange={(e) => setPersonalInfo({ ...personalInfo, language: e.target.value })}
                            className="w-full bg-[#FAFAFA] border border-gray-200 font-medium py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Region</label>
                          <input
                            type="text"
                            value={personalInfo.region}
                            onChange={(e) => setPersonalInfo({ ...personalInfo, region: e.target.value })}
                            className="w-full bg-[#FAFAFA] border border-gray-200 font-medium py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Reporting Governance Unit</label>
                        <input
                          type="text"
                          value={personalInfo.reportingStructure}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, reportingStructure: e.target.value })}
                          className="w-full bg-[#FAFAFA] border border-gray-200 font-medium py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Organizational Field Unit</label>
                        <input
                          type="text"
                          value={personalInfo.orgUnit}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, orgUnit: e.target.value })}
                          className="w-full bg-[#FAFAFA] border border-gray-200 font-medium py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                  </div>

                  {/* Operational Status & Expertise Tags */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-gray-200 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Real-time Operational Status Indicator</label>
                        <select
                          value={personalInfo.operationalStatus}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, operationalStatus: e.target.value as any })}
                          className="w-full bg-white border border-gray-200 font-bold py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                        >
                          <option value="Active Ops">🟢 Active Operations (Ready)</option>
                          <option value="Focus Mode">🔴 Deep Focus (Limit Interruptions)</option>
                          <option value="Away">⏳ Away from Terminal</option>
                          <option value="In Meeting">🔵 In Governance Call</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Expertise Domain Taxonomy Tags</label>
                        <div className="flex flex-wrap gap-1">
                          {personalInfo.expertiseTags?.map((tag, idx) => (
                            <span key={idx} className="bg-indigo-50 text-indigo-800 text-[10px] font-semibold px-2 py-0.5 rounded border border-indigo-100 flex items-center gap-1 uppercase tracking-tight">
                              {tag}
                              <button 
                                type="button" 
                                onClick={() => {
                                  const updated = personalInfo.expertiseTags?.filter((_, i) => i !== idx);
                                  setPersonalInfo({ ...personalInfo, expertiseTags: updated });
                                }}
                                className="hover:text-rose-600 font-bold"
                              >
                                &times;
                              </button>
                            </span>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              const promptTag = prompt("Enter new Expertise Tag:");
                              if (promptTag) {
                                setPersonalInfo({
                                  ...personalInfo,
                                  expertiseTags: [...(personalInfo.expertiseTags || []), promptTag]
                                });
                              }
                            }}
                            className="bg-white border text-gray-600 border-gray-200 hover:bg-gray-50 text-[10px] font-bold px-2 py-0.5 rounded uppercase cursor-pointer"
                          >
                            + Add Tag
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Submission and Saved feedback */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div>
                      {saveSuccess && (
                        <span className="text-xs text-emerald-600 font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4" /> Identity synchronization authenticated across LuTrack BOS memory.
                        </span>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-5 rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-3xs"
                    >
                      {saving ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Synchronizing identity...
                        </>
                      ) : 'Persist Alignment Parameters'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* ACCOUNT SECURITY CENTER Tab */}
            {activeTab === 'security' && (
              <motion.div 
                key="tab-security"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-base font-bold text-gray-900 font-sans tracking-tight flex items-center gap-1.5">
                      <ShieldCheck className="h-5 w-5 text-indigo-500" /> Account Security Center
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">Govern security tokens, rotate passwords, and audit login access metrics.</p>
                  </div>
                  <span className={cn(
                    "px-3 py-1 font-bold rounded-full font-mono text-[10px] uppercase border",
                    securityStatus === 'High Sec' ? "bg-emerald-50 text-emerald-800 border-emerald-250 animate-pulse" : "bg-rose-50 text-rose-800 border-rose-250"
                  )}>
                    🛡️ Status: {securityStatus}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Password integrity rotation */}
                  <div className="space-y-3 bg-[#FAFAFA] p-4 rounded-xl border border-gray-200">
                    <h3 className="text-xs font-bold text-gray-800 uppercase tracking-widest font-mono pb-1 border-b border-gray-200 flex items-center gap-1">
                      <Key className="h-3.5 w-3.5 text-gray-400" /> Password Integrity Control
                    </h3>
                    
                    <div className="space-y-3 pt-1">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Rotate New Password</label>
                        <div className="relative">
                          <input
                            type={showPasswordRaw ? "text" : "password"}
                            placeholder="•••••••••••••••"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full bg-white border border-gray-200 font-mono py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                          />
                          <button 
                            type="button" 
                            onClick={() => setShowPasswordRaw(!showPasswordRaw)}
                            className="absolute right-2.5 top-2 text-gray-400 hover:text-gray-650 cursor-pointer"
                          >
                            {showPasswordRaw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Confirm Rotated Password</label>
                        <input
                          type={showPasswordRaw ? "text" : "password"}
                          placeholder="••••••••••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full bg-white border border-gray-200 font-mono py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!newPassword) {
                            alert("Please supply a valid secure pass-token");
                            return;
                          }
                          if (newPassword !== confirmPassword) {
                            alert("Input mismatch: verify password alignment");
                            return;
                          }
                          alert("Secure pass-token rotated successfully!");
                          setNewPassword('');
                          setConfirmPassword('');
                          setSecurityStatus('High Sec');
                          LuTrackDB.logActivity(activeWorkspace.id, personalInfo.name, 'rotated account credentials securely', 'System Login Core', 'workspace');
                        }}
                        className="w-full bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 text-xs font-bold py-2 rounded-lg transition shrink-0 cursor-pointer"
                      >
                        Enforce Rotational Shift
                      </button>
                    </div>
                  </div>

                  {/* MFA / 2FA Governance */}
                  <div className="space-y-3 bg-[#FAFAFA] p-4 rounded-xl border border-gray-200 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-gray-800 uppercase tracking-widest font-mono pb-1 border-b border-gray-200 flex items-center gap-1">
                        <UserCheck className="h-3.5 w-3.5 text-gray-400" /> Multi-Factor Attestation (MFA)
                      </h3>

                      <div className="pt-2.5 space-y-2 text-xs text-gray-600 leading-relaxed">
                        <p>To preserve operational compliance within {activeWorkspace.name}, MFA authentication shields administrative actions.</p>
                        
                        <div className="flex items-center justify-between p-2.5 bg-white border border-gray-150 rounded-lg mt-3">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-bold text-gray-900 uppercase font-mono tracking-tight block">TOTP Authenticator Apps</span>
                            <span className="text-[10px] text-gray-500 block">Google, 1Password, or Authy tokens.</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setMfaEnabled(!mfaEnabled);
                              if (!mfaEnabled) {
                                setShowQr(true);
                              } else {
                                setShowQr(false);
                              }
                            }}
                            className={cn(
                              "px-3 py-1 text-[10px] font-extrabold uppercase rounded border transition-all cursor-pointer",
                              mfaEnabled ? "bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200" : "bg-amber-50 border-amber-200 text-amber-800 hover:bg-slate-50"
                            )}
                          >
                            {mfaEnabled ? "Disable MFA 🔒" : "Enable MFA 🔓"}
                          </button>
                        </div>
                      </div>
                    </div>

                    {showQr && (
                      <div className="mt-3.5 p-3 bg-white rounded-lg border border-gray-150 flex items-center gap-3.5 animate-fadeIn">
                        <div className="h-16 w-16 bg-slate-100 rounded border border-gray-200 flex items-center justify-center font-bold text-[9px] text-slate-400 select-none">
                          [ QR CODE ]
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-gray-800 uppercase tracking-tight block font-mono">Scan Authenticator QR</span>
                          <p className="text-[11px] text-gray-500">Provide secret: <code className="bg-slate-50 border rounded text-rose-600 px-1 py-0.2 select-all">LUT_BOS_MFA_SEC_9411</code></p>
                          <button 
                            onClick={() => {
                              setShowQr(false);
                              setMfaEnabled(true);
                            }}
                            className="text-[9px] text-indigo-700 font-bold hover:underline"
                          >
                            Confirm MFA Pairing Verified
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                </div>

                {/* Sec Log Audit checklist */}
                <div className="p-4 bg-slate-50 rounded-xl border border-gray-200 space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                    <span className="text-[11px] font-bold text-gray-700 uppercase tracking-widest font-mono flex items-center gap-1">
                      <Activity className="h-3.5 w-3.5 text-indigo-500" /> Recent Security Access Checkpoints
                    </span>
                    <button 
                      onClick={() => setActiveDrawer('securityLogs')}
                      className="text-[10px] text-indigo-700 font-bold hover:underline cursor-pointer"
                    >
                      Audit Trail System Explorer →
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {securityLogs.slice(0, 3).map((log, idx) => (
                      <div key={idx} className="bg-white border border-gray-150 rounded-lg p-2.5 flex items-center justify-between text-xs font-mono">
                        <div className="space-y-0.5">
                          <p className="font-bold text-gray-800">{log.eventName}</p>
                          <p className="text-[10px] text-gray-400">Request IP Address: {log.ip}</p>
                        </div>
                        <div className="text-right">
                          <span className="bg-emerald-50 text-emerald-800 border border-emerald-150 px-2 py-0.5 rounded text-[10px] font-semibold">{log.status}</span>
                          <p className="text-[9px] text-gray-400 mt-0.5" suppressHydrationWarning>
                            {new Date(log.date).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* NOTIFICATION GOVERNANCE Tab */}
            {activeTab === 'notifications' && (
              <motion.div 
                key="tab-notifications"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-base font-bold text-gray-950 font-sans tracking-tight">Notification Governance System</h2>
                  <p className="text-xs text-gray-400 mt-1">Coordinate real-time notification priority matrix alerts based on industrial operations.</p>
                </div>

                {/* Notifications Channels grid configurations */}
                <div className="border border-gray-200 rounded-xl overflow-hidden shadow-3xs">
                  <div className="grid grid-cols-12 bg-slate-50 border-b border-gray-250 p-2.5 text-[10px] font-bold text-gray-600 uppercase font-mono tracking-wider">
                    <div className="col-span-4">Operation Trigger</div>
                    <div className="col-span-2 text-center">In-App Stream</div>
                    <div className="col-span-2 text-center">E-Mail Gateway</div>
                    <div className="col-span-2 text-center">Mobile SMS Push</div>
                    <div className="col-span-2 text-center">Critical Digest</div>
                  </div>

                  <div className="divide-y divide-gray-150 bg-white">
                    
                    {/* SECTION A: EXECUTION NOTIFICATIONS */}
                    <div className="p-2.5 bg-indigo-50/20 text-[10px] font-bold text-indigo-700 uppercase tracking-widest font-mono">
                      A. Execution & Workflow Orchestration
                    </div>
                    {Object.entries({
                      taskAssignment: 'Duty Assignments & Declarations',
                      overdueAlert: 'Critical Schedule Expirations',
                      milestoneChange: 'Target Phase Transitions',
                      dependencyConflict: 'Execution Block Scheduling Conflicts'
                    }).map(([key, label]) => (
                      <div key={key} className="grid grid-cols-12 p-3 text-xs items-center hover:bg-slate-50 transition border-t border-gray-100">
                        <div className="col-span-4 font-semibold text-gray-800">{label}</div>
                        {(['inapp', 'email', 'push', 'digest'] as const).map(ch => (
                          <div key={ch} className="col-span-2 text-center">
                            <input
                              type="checkbox"
                              checked={(notificationsConfig as any)[key][ch]}
                              onChange={(e) => {
                                const updated = { ...notificationsConfig };
                                (updated as any)[key][ch] = e.target.checked;
                                setNotificationsConfig(updated);
                              }}
                              className="rounded border-gray-300 text-indigo-650 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                            />
                          </div>
                        ))}
                      </div>
                    ))}

                    {/* SECTION B: CRM NOTIFICATIONS */}
                    <div className="p-2.5 bg-slate-50 text-[10px] font-bold text-gray-600 uppercase tracking-widest font-mono">
                      B. Customer Relationship SLA Metrics (CRM)
                    </div>
                    {Object.entries({
                      clientActivity: 'Partner Scope Redefinitions',
                      contractUpdate: 'Sub-contractor Sign-off Alerts',
                      accountEscalation: 'SLA Risk Factor Mitigations'
                    }).map(([key, label]) => (
                      <div key={key} className="grid grid-cols-12 p-3 text-xs items-center hover:bg-slate-50 transition border-t border-gray-105">
                        <div className="col-span-4 font-semibold text-gray-800">{label}</div>
                        {(['inapp', 'email', 'push', 'digest'] as const).map(ch => (
                          <div key={ch} className="col-span-2 text-center">
                            <input
                              type="checkbox"
                              checked={(notificationsConfig as any)[key][ch]}
                              onChange={(e) => {
                                const updated = { ...notificationsConfig };
                                (updated as any)[key][ch] = e.target.checked;
                                setNotificationsConfig(updated);
                              }}
                              className="rounded border-gray-300 text-indigo-650 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                            />
                          </div>
                        ))}
                      </div>
                    ))}

                    {/* SECTION C: KNOWLEDGE */}
                    <div className="p-2.5 bg-[#FAFAFA] text-[10px] font-bold text-gray-600 uppercase tracking-widest font-mono">
                      C. Regulatory Guidelines & Wiki Hub (Knowledge)
                    </div>
                    {Object.entries({
                      sopApprovals: 'Standard SOP Approvals',
                      staleDocs: 'Outdated Safety Code Flags'
                    }).map(([key, label]) => (
                      <div key={key} className="grid grid-cols-12 p-3 text-xs items-center hover:bg-slate-50 transition border-t border-gray-105">
                        <div className="col-span-4 font-semibold text-gray-800">{label}</div>
                        {(['inapp', 'email', 'push', 'digest'] as const).map(ch => (
                          <div key={ch} className="col-span-2 text-center">
                            <input
                              type="checkbox"
                              checked={(notificationsConfig as any)[key][ch]}
                              onChange={(e) => {
                                const updated = { ...notificationsConfig };
                                (updated as any)[key][ch] = e.target.checked;
                                setNotificationsConfig(updated);
                              }}
                              className="rounded border-gray-300 text-indigo-650 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                            />
                          </div>
                        ))}
                      </div>
                    ))}

                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-gray-200">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-gray-900 uppercase font-mono block">Dynamic Immediate Escalation Mode</span>
                    <p className="text-xs text-gray-500">Enable pager trigger override for critical milestones.</p>
                  </div>
                  <button
                    onClick={() => {
                      alert("Critical Pager Escalations Armed for high severity events!");
                    }}
                    className="bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-[10px] font-bold uppercase px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    🚨 Arm Pager (Priority Override)
                  </button>
                </div>
              </motion.div>
            )}

            {/* AI PERSONALIZATION CENTER Tab */}
            {activeTab === 'ai' && (
              <motion.div 
                key="tab-ai"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-base font-bold text-gray-950 font-sans tracking-tight flex items-center gap-1.5">
                    <Sparkles className="h-5 w-5 text-emerald-500 animate-pulse" /> BOS AI Persona & Preference Tuning
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">Harmonize the LuTrack cognitive generator to matches operational risk and delivery speed goals.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Cognitive Assistant Base Agent Persona</label>
                    <select
                      value={aiSettings.copilotBehavior}
                      onChange={(e) => setAiSettings({ ...aiSettings, copilotBehavior: e.target.value })}
                      className="w-full bg-[#FAFAFA] border border-gray-200 font-bold py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="Analytical Agent">🧠 Analytical Auditor (System checks and precise audits)</option>
                      <option value="Proactive Automator">⚡ Proactive Automator (Drafts templates and auto-triggers queues)</option>
                      <option value="Passive Advisor">💬 Passive Consultant (Responded strictly with conversational Q&A)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Operational Pattern Tuning Bias</label>
                    <select
                      value={aiSettings.recommendationTuning}
                      onChange={(e) => setAiSettings({ ...aiSettings, recommendationTuning: e.target.value })}
                      className="w-full bg-[#FAFAFA] border border-gray-200 font-bold py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="High Precision Operations">🎯 High Precision Operations (Minimal suggestions, low tolerances)</option>
                      <option value="Aggressive Project Acceleration">🚀 Aggressive Project Acceleration (Suggestions targeted at delivery speed)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Execution Stream Pulse</label>
                    <input
                      type="text"
                      readOnly
                      value={aiSettings.workflowIntelligenceFreq}
                      className="w-full bg-slate-50 border border-gray-150 text-gray-500 font-medium py-1.5 px-3 rounded-lg text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">BOS AI Executive Digest Frequency</label>
                    <select
                      value={aiSettings.aiDigestFrequency}
                      onChange={(e) => setAiSettings({ ...aiSettings, aiDigestFrequency: e.target.value })}
                      className="w-full bg-[#FAFAFA] border border-gray-200 font-bold py-1.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="Daily Summary">📅 Daily Executive Briefing (08:00 AM UTC)</option>
                      <option value="Weekly Analysis">🗓️ Weekly Operational Audit (Fridays)</option>
                      <option value="Immediate Pager Alerts">🔔 Immediate Critical Signals Trigger Only</option>
                    </select>
                  </div>

                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-gray-250/50 space-y-4">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono block">Autonomous Agent Permissions Matrix</span>
                  
                  <div className="flex items-center justify-between bg-white border border-gray-200 p-3 rounded-lg">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-gray-900 uppercase font-mono block">Allow AI-driven Status Transition Predictions</span>
                      <p className="text-xs text-gray-500">Automatically alerts supervisor when tasks might be bottlenecked.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={aiSettings.automationPermissions}
                      onChange={(e) => setAiSettings({ ...aiSettings, automationPermissions: e.target.checked })}
                      className="rounded border-gray-300 text-indigo-650 h-4 w-4 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 text-xs">
                  <button 
                    onClick={() => {
                      alert("Tuning weights saved in AI context dictionary.");
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg cursor-pointer shadow-3xs"
                  >
                    Commit AI Tuning Weights
                  </button>
                </div>
              </motion.div>
            )}

            {/* WORKSPACE PARTICIPATION PANEL Tab */}
            {activeTab === 'workspaces' && (
              <motion.div 
                key="tab-workspaces"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-base font-bold text-gray-950 font-sans tracking-tight">Workspace Participation & Governance</h2>
                  <p className="text-xs text-gray-400 mt-1">LuTrack is a multi-tenant platform. Swapping workspace focus aligns the primary interface context.</p>
                </div>

                <div className="space-y-3">
                  {allWorkspaces.map((ws) => {
                    const isFocus = ws.id === activeWorkspace.id;
                    return (
                      <div 
                        key={ws.id}
                        className={cn(
                          "p-4 rounded-xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4",
                          isFocus ? "bg-indigo-50/20 border-indigo-200 shadow-3xs" : "bg-white border-gray-200 hover:border-gray-300"
                        )}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-gray-950">{ws.name}</span>
                            {isFocus && (
                              <span className="bg-indigo-100 text-indigo-800 text-[9px] font-bold px-2 py-0.5 rounded uppercase font-mono tracking-wider">
                                Currently Focused Terminus
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 leading-normal max-w-lg">{ws.description}</p>
                          <p className="text-[10px] text-gray-400 font-mono font-bold uppercase">Workspace ID Token: {ws.id}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
                          {isFocus ? (
                            <span className="text-xs text-emerald-600 font-bold bg-emerald-50 border border-emerald-150 px-3 py-1.5 rounded-lg flex items-center gap-1">
                              <CheckCircle2 className="h-4 w-4" /> Activated Terminal
                            </span>
                          ) : (
                            <button
                              onClick={() => handleSwitchWorkspace(ws)}
                              className="bg-white border border-gray-250 text-gray-700 hover:bg-gray-50 text-xs font-bold py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
                            >
                              Connect Terminus Stream
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-4 bg-slate-50 border border-gray-200 rounded-xl space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono block">Tenant Organization Information</span>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-gray-400 block font-mono uppercase text-[9px]">Scope Roles</span>
                      <p className="font-bold text-gray-800">Owner, Admin, Contributor</p>
                    </div>
                    <div>
                      <span className="text-gray-400 block font-mono uppercase text-[9px]">Default Region</span>
                      <p className="font-bold text-gray-800">Singapore VPC East</p>
                    </div>
                    <div>
                      <span className="text-gray-400 block font-mono uppercase text-[9px]">Workspace Volume</span>
                      <p className="font-bold text-gray-800">{allWorkspaces.length} Scopes Active</p>
                    </div>
                    <div>
                      <span className="text-gray-400 block font-mono uppercase text-[9px]">Governance Mode</span>
                      <p className="font-bold text-gray-800">Enterprise Self-Managed</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* PRODUCTIVITY + EXECUTION PREFERENCES Tab */}
            {activeTab === 'preferences' && (
              <motion.div 
                key="tab-preferences"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-base font-bold text-gray-950 font-sans tracking-tight">Enterprise Visual Settings & Preferences</h2>
                  <p className="text-xs text-gray-400 mt-1">Refine the density, layout style, visual themes, and typography settings of your LuTrack workstation.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-b pb-6 border-gray-150">
                  
                  {/* Global Theme with instant response */}
                  <div className="space-y-1.5 col-span-1 md:col-span-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Workstation Interface Theme Mode</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'light', label: '☀️ Standard Light', desc: 'Default high contrast clean styling' },
                        { id: 'dark', label: '🌙 Twilight Slate', desc: 'Eye-safe deep-navy operational console' },
                        { id: 'system', label: '🖥️ System Default', desc: 'Syncs with container OS credentials' }
                      ].map((th) => (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => onUpdateUxPrefs?.({ theme: th.id })}
                          className={cn(
                            "py-2 px-3 border rounded-lg text-xs font-bold transition cursor-pointer text-left flex flex-col gap-0.5",
                            (uxPrefs?.theme || 'light') === th.id ? "bg-indigo-50 border-indigo-200 text-indigo-750" : "bg-white border-gray-200 text-gray-600 hover:bg-slate-50"
                          )}
                        >
                          <span>{th.label}</span>
                          <span className="text-[10px] text-gray-400 font-normal">{th.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Typography Selection - System Specifics */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Workstation Typography System</label>
                    <select
                      value={uxPrefs?.typography || 'modern-sans'}
                      onChange={(e) => onUpdateUxPrefs?.({ typography: e.target.value })}
                      className="w-full bg-white border border-gray-200 font-bold py-2.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="modern-sans">Inter (Modern Swiss Geometric Sans)</option>
                      <option value="corporate-sans">IBM Plex Sans (Professional Formal Corporate)</option>
                      <option value="technical-mono">JetBrains Mono (Technical / Mono Operational)</option>
                    </select>
                  </div>

                  {/* Layout Style Mode - Bento, Grid, Focus */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">BOS Multi-Layout Style Mode</label>
                    <select
                      value={uxPrefs?.layoutStyle || 'bento'}
                      onChange={(e) => onUpdateUxPrefs?.({ layoutStyle: e.target.value })}
                      className="w-full bg-white border border-gray-200 font-bold py-2.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="bento">🍱 Bento Executive Dashboard (Default Widgets Matrix)</option>
                      <option value="grid">📊 Enterprise ERP Grid (High density, detail-heavy tables)</option>
                      <option value="focus">🎯 Minimalist Focus Workspace (Linear style, zero distraction)</option>
                    </select>
                  </div>

                  {/* Density controls with instant response */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Console View Density Preset</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setLayoutPreferences({ ...layoutPreferences, density: 'compact' });
                          onUpdateUxPrefs?.({ density: 'compact' });
                        }}
                        className={cn(
                          "py-2.5 px-3 border rounded-lg text-xs font-bold transition cursor-pointer text-center",
                          (uxPrefs?.density || layoutPreferences.density) === 'compact' ? "bg-indigo-50 border-indigo-200 text-indigo-750" : "bg-white border-gray-200 text-gray-600 hover:bg-slate-50"
                        )}
                      >
                        Compact Grid (High Data Density)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLayoutPreferences({ ...layoutPreferences, density: 'comfortable' });
                          onUpdateUxPrefs?.({ density: 'comfortable' });
                        }}
                        className={cn(
                          "py-2.5 px-3 border rounded-lg text-xs font-bold transition cursor-pointer text-center",
                          (uxPrefs?.density || layoutPreferences.density) === 'comfortable' ? "bg-indigo-50 border-indigo-200 text-indigo-750" : "bg-white border-gray-200 text-gray-600 hover:bg-slate-50"
                        )}
                      >
                        Comfortable Standard (Spacious Layout)
                      </button>
                    </div>
                  </div>

                  {/* Contrast Mode Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Accessibility Contrast Profile</label>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {[
                        { id: 'standard', label: 'Standard' },
                        { id: 'high', label: 'Solid High' },
                        { id: 'low', label: 'Soft Pastel' }
                      ].map((cs) => (
                        <button
                          key={cs.id}
                          type="button"
                          onClick={() => onUpdateUxPrefs?.({ contrastMode: cs.id })}
                          className={cn(
                            "py-2.5 px-2 border rounded-lg font-bold transition cursor-pointer text-center",
                            (uxPrefs?.contrastMode || 'standard') === cs.id ? "bg-indigo-50 border-indigo-200 text-indigo-750" : "bg-white border-gray-200 hover:bg-slate-50 text-gray-600"
                          )}
                        >
                          {cs.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Default Project Matrix View</label>
                    <select
                      value={layoutPreferences.defaultProjectView}
                      onChange={(e) => setLayoutPreferences({ ...layoutPreferences, defaultProjectView: e.target.value })}
                      className="w-full bg-[#FAFAFA] border border-gray-200 font-bold py-2.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="List View">🏢 Unified SLA List (Maximum Metadata)</option>
                      <option value="Timeline Gantt">📅 Operations Gantt Timeline (Schedules/Budgets)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase font-mono">Default Task Engine Mode</label>
                    <select
                      value={layoutPreferences.taskViewPreference}
                      onChange={(e) => setLayoutPreferences({ ...layoutPreferences, taskViewPreference: e.target.value })}
                      className="w-full bg-[#FAFAFA] border border-gray-200 font-bold py-2.5 px-3 rounded-lg text-gray-800 text-xs focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="Kanban Column Board">🗂️ Interactive Kanban Board (Status Columns)</option>
                      <option value="Structured List Table">📋 Compact Tabular Directory (Filtering/Grouping)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase font-mono block">Governance Keyboard Shortcuts</label>
                    <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border">
                      <span className="text-[10px] font-bold text-gray-700 font-mono">Enable Keyboard Safe Shortcuts</span>
                      <input
                        type="checkbox"
                        checked={layoutPreferences.keyboardShortcutsEnabled}
                        onChange={(e) => setLayoutPreferences({ ...layoutPreferences, keyboardShortcutsEnabled: e.target.checked })}
                        className="rounded border-gray-300 text-indigo-650 h-3.5 w-3.5 cursor-pointer"
                      />
                    </div>
                  </div>

                </div>

                {/* Keyboard Shortcut Cheat Sheet list block */}
                {layoutPreferences.keyboardShortcutsEnabled && (
                  <div className="p-4 bg-[#FAFAFA] border border-gray-150 rounded-xl space-y-2.5">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest font-mono block">Keyboard Control Keybindings Cheat Sheet</span>
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                      <div className="flex justify-between border-b pb-1 font-medium">
                        <span>🚀 Jump to Dashboard overview:</span>
                        <kbd className="bg-white border rounded px-1.5 py-0.2 shadow-3xs font-semibold">G then D</kbd>
                      </div>
                      <div className="flex justify-between border-b pb-1 font-medium">
                        <span>📋 Assemble Task Scope:</span>
                        <kbd className="bg-white border rounded px-1.5 py-0.2 shadow-3xs font-semibold">Command + N</kbd>
                      </div>
                      <div className="flex justify-between border-b pb-1 font-medium">
                        <span>🔍 Search Global Directory:</span>
                        <kbd className="bg-white border rounded px-1.5 py-0.2 shadow-3xs font-semibold">/</kbd>
                      </div>
                      <div className="flex justify-between border-b pb-1 font-medium">
                        <span>🏢 Toggle Workspace selector:</span>
                        <kbd className="bg-white border rounded px-1.5 py-0.2 shadow-3xs font-semibold">Ctrl + W</kbd>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ACTIVITY + AUDIT TIMELINE Tab */}
            {activeTab === 'activity' && (
              <motion.div 
                key="tab-activity"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-base font-bold text-gray-950 font-sans tracking-tight">Personal Operational Timeline</h2>
                    <p className="text-xs text-gray-400 mt-1">Self-auditable chronological compilation of executed tasks and system triggers. All events are persistent.</p>
                  </div>
                  <button 
                    onClick={() => {
                      alert("Compiling legal audit record export...");
                    }}
                    className="bg-white border text-gray-700 hover:bg-gray-50 text-xs font-bold py-1.5 px-3 rounded-lg border-gray-250 transition cursor-pointer"
                  >
                    📥 Export Cryptographic Audit Record
                  </button>
                </div>

                <div className="space-y-4 relative pl-6 border-l-2 border-indigo-100 py-2">
                  {[
                    { action: 'persisted rotational credentials shift', target: 'Security Center Token', date: '2026-05-20T08:12:10Z', icon: '🔑', desc: 'Secure passwords updated under organizational security level 3 constraints.' },
                    { action: 'assembled project scope', target: 'Hospitality Green Renovation Phase 2', date: '2026-05-19T14:20:00Z', icon: '💼', desc: 'Assigned budget schema alignment parameters on Synergetic client CRM module.' },
                    { action: 'aligned task checklist criteria', target: 'MFA attestation pairing verification', date: '2026-05-18T09:30:11Z', icon: '📋', desc: 'SOP compliance checklist assigned to developer member dang.' },
                    { action: 'published workspace guideline', target: 'Regulatory Compliance Standard Operating Procedure', date: '2026-05-15T11:00:55Z', icon: '📜', desc: 'Established global SLA metric boundaries for contractor partners.' }
                  ].map((act, index) => (
                    <div key={index} className="relative group animate-fadeIn">
                      
                      {/* Circle bullet point */}
                      <span className="absolute -left-9 top-1 bg-white border-2 border-indigo-500 h-5 w-5 rounded-full flex items-center justify-center shadow-3xs group-hover:scale-110 transition text-xs">
                        {act.icon}
                      </span>

                      <div className="bg-white border hover:border-indigo-200 transition-all p-3 rounded-xl space-y-1 shadow-3xs">
                        <div className="flex items-center justify-between font-mono text-[11px] text-gray-400">
                          <span className="font-bold text-gray-500 uppercase">{act.action}</span>
                          <span suppressHydrationWarning>{new Date(act.date).toLocaleDateString()}</span>
                        </div>
                        <h4 className="text-sm font-bold text-gray-900 tracking-tight">{act.target}</h4>
                        <p className="text-xs text-gray-500 leading-normal">{act.desc}</p>
                      </div>

                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* SESSION + DEVICE MANAGEMENT Tab */}
            {activeTab === 'sessions' && (
              <motion.div 
                key="tab-sessions"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-base font-bold text-gray-950 font-sans tracking-tight">Active Device & Sessions Center</h2>
                  <p className="text-xs text-gray-400 mt-1">Audit which browser gateways currently access your LuTrack operational credentials.</p>
                </div>

                <div className="space-y-3.5">
                  {sessions.map((sess) => (
                    <div key={sess.id} className="bg-white border rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-rose-200 transition">
                      <div className="flex items-start gap-3.5">
                        <div className="h-10 w-10 bg-slate-50 border border-gray-150 rounded-lg flex items-center justify-center text-gray-400 shrink-0">
                          {sess.device.includes('iPhone') ? <Smartphone className="h-5 w-5 text-indigo-500" /> : <Laptop className="h-5 w-5 text-indigo-500" />}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-gray-950">{sess.device}</span>
                            {sess.active && (
                              <span className="bg-emerald-50 text-emerald-800 border-emerald-150 border px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider font-mono">
                                Active Gate Terminal
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-gray-550 font-medium font-mono">
                            <span>Browser: {sess.browser}</span>
                            <span>•</span>
                            <span>IP Address: <code className="bg-slate-50 px-1 rounded select-all text-indigo-650 font-bold">{sess.ip}</code></span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5 text-gray-500">
                              <MapPin className="h-3 w-3" /> {sess.location}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-450 italic font-medium">{sess.duration}</p>
                        </div>
                      </div>

                      <div className="shrink-0 self-start md:self-center">
                        {sess.active ? (
                          <span className="text-xs font-bold text-gray-400 italic">This Terminal</span>
                        ) : (
                          <button
                            onClick={() => handleRevokeSession(sess.id)}
                            className="bg-rose-50 border border-rose-205 text-rose-700 hover:bg-rose-100 text-xs font-bold py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
                          >
                            Revoke Authorization
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center p-4 bg-rose-50/20 border border-rose-200 rounded-xl">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-rose-950 block uppercase tracking-tight font-mono">Emergency Quarantine Option</span>
                    <p className="text-xs text-rose-800">Immediately logs out all sessions except this active interactive gateway.</p>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm("Execute universal logout across all other instances?")) {
                        setSessions(prev => prev.filter(s => s.active));
                        alert("Quarantine sequence executed successfully.");
                      }
                    }}
                    className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold py-2 px-4 rounded-lg transition shadow-3xs cursor-pointer"
                  >
                    Revoke All Other Terminals
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

        </div>

      </div>

      {/* DETAIL DRAWERS PORTALS */}
      <AnimatePresence>
        {activeDrawer === 'workspaces' && (
          <DrawerOverlay title="Workspace Governance Memberships" onClose={() => setActiveDrawer(null)}>
            <div className="space-y-4">
              <p className="text-xs text-slate-500 leading-normal">Deep registry audit of directories and RBAC authorities associated with Dang Kiem.</p>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-gray-150 space-y-3 font-mono">
                {allWorkspaces.map(ws => (
                  <div key={ws.id} className="bg-white border rounded-lg p-3 text-xs space-y-1.5">
                    <div className="flex items-center justify-between border-b pb-1">
                      <span className="font-extrabold text-slate-900">{ws.name}</span>
                      <span className="text-[10px] bg-slate-50 border px-1.5 py-0.2 rounded font-bold uppercase text-slate-500">Tenant</span>
                    </div>
                    <div className="grid grid-cols-2 gap-y-1.5 text-[10px]">
                      <div>
                        <span className="text-gray-400 block font-mono text-[9px] uppercase">My Role Authority:</span>
                        <span className="font-bold text-gray-800 uppercase">Owner (Full Permissions)</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block font-mono text-[9px] uppercase">Status Check:</span>
                        <span className="font-bold text-emerald-600 uppercase">🟢 ACTIVE CONTEXT</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-400 block font-mono text-[9px] uppercase">Compliance Directive:</span>
                        <span className="font-medium text-gray-600 uppercase">ISO_9001, HIPAA SECURE</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-indigo-50/20 p-3 rounded-lg border border-indigo-200 flex items-start gap-2 text-xs">
                <AlertCircle className="h-4 w-4 text-indigo-650 shrink-0 mt-0.5" />
                <div className="space-y-0.5 text-indigo-900 leading-normal">
                  <span className="font-bold block uppercase tracking-tight font-mono text-[10px]">Active Multi-tenant Directory Match</span>
                  <p>Changes made to workspaces will propagate to organization administrators in real time.</p>
                </div>
              </div>
            </div>
          </DrawerOverlay>
        )}

        {activeDrawer === 'securityLogs' && (
          <DrawerOverlay title="Advanced IAM Security Audit Logs" onClose={() => setActiveDrawer(null)}>
            <div className="space-y-4 font-mono">
              <div className="flex justify-between items-center text-xs">
                <p className="text-slate-500">Identity attestation ledger trails (read-only system immutable)</p>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 px-1.5 border border-emerald-200.rounded uppercase font-bold">100% Cryptographically Verified</span>
              </div>

              <div className="space-y-2 max-h-[480px] overflow-y-auto">
                {securityLogs.map((log, idx) => (
                  <div key={idx} className="bg-slate-50 p-2.5 rounded-lg border border-gray-150 text-xs text-left">
                    <div className="flex items-center justify-between text-[10px] border-b pb-1 border-gray-200">
                      <span className="text-indigo-700 font-bold uppercase">{log.eventName}</span>
                      <span className="text-slate-400" suppressHydrationWarning>{new Date(log.date).toLocaleString()}</span>
                    </div>
                    <div className="mt-1 flex justify-between text-[10px]">
                      <span>Source Node IP: <code className="bg-white border rounded px-1">{log.ip}</code></span>
                      <span className="font-bold text-emerald-600 block">{log.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </DrawerOverlay>
        )}

        {activeDrawer === 'aiSettings' && (
          <DrawerOverlay title="Cognitive AI Performance Hyperparameters" onClose={() => setActiveDrawer(null)}>
            <div className="space-y-4 font-mono text-xs">
              <p className="text-slate-500">Tune the direct deep learning tokens and predictive accuracy values of the LuTrack AI system.</p>
              
              <div className="space-y-3.5 bg-slate-50 p-4 rounded-xl border border-gray-150">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-700 uppercase block">Model Temperature (0.0 = Precise, 1.0 = Creative)</span>
                  <div className="flex items-center gap-3">
                    <input type="range" min="0.0" max="1.0" step="0.1" defaultValue="0.2" className="flex-1 accent-indigo-600" />
                    <span className="font-bold border bg-white px-2 py-0.5 rounded text-gray-800">0.2</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-700 uppercase block">Maximum Completion Tokens</span>
                  <div className="flex items-center gap-3">
                    <input type="range" min="100" max="4000" step="100" defaultValue="1500" className="flex-1 accent-indigo-600" />
                    <span className="font-bold border bg-white px-2 py-0.5 rounded text-gray-800">1500</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-700 uppercase block">Context Token Pruning Threshold</span>
                  <select className="w-full bg-white border rounded p-1 text-xs font-bold cursor-pointer">
                    <option>Smart Semantic Summarizer (Optimized)</option>
                    <option>FIFO Queue Drop</option>
                    <option>Infinite Sliding Window Context</option>
                  </select>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-150 rounded-lg text-xs leading-normal">
                <span className="font-bold block uppercase tracking-tight text-[10px]">AI Optimization Compliant</span>
                <p className="text-[11px]">These weights feed straight into standard Gemini API requests with zero middleware delay.</p>
              </div>
            </div>
          </DrawerOverlay>
        )}

        {activeDrawer === 'notifications' && (
          <DrawerOverlay title="Advanced Pager Escalate Matrix" onClose={() => setActiveDrawer(null)}>
            <div className="space-y-4 text-xs font-mono">
              <p className="text-slate-500">Determine high availability incident management routing parameters.</p>
              
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border">
                <div className="space-y-1 bg-white border p-3 rounded-lg">
                  <span className="text-[10px] font-bold text-gray-800 uppercase block">Critical Operations Escalate Path</span>
                  <p className="text-[10px] text-gray-400 mt-1">When tasks remain unassigned for more than 48 hours, escalate to:</p>
                  <select className="w-full bg-[#FAFAFA] border rounded p-1 text-xs cursor-pointer focus:ring-1 font-bold mt-2">
                    <option>Principal Enterprise SaaS Architect (Dang Kiem)</option>
                    <option>Secondary Backup Supervisor Queue</option>
                    <option>Global Workspace Administrators Group</option>
                  </select>
                </div>

                <div className="space-y-1 bg-white border p-3 rounded-lg">
                  <span className="text-[10px] font-bold text-gray-800 uppercase block">Quiet Hours Incident Filter</span>
                  <div className="flex justify-between items-center mt-2">
                    <span>Mute non-priority alerts between:</span>
                    <input type="text" defaultValue="22:00 - 06:00" className="border rounded px-2 py-0.5 text-center w-24 bg-slate-50 text-xs font-bold" />
                  </div>
                </div>
              </div>
            </div>
          </DrawerOverlay>
        )}

        {activeDrawer === 'analytics' && (
          <DrawerOverlay title="Task Volume & Operational Performance" onClose={() => setActiveDrawer(null)}>
            <div className="space-y-4 font-mono text-xs">
              <p className="text-slate-500">Quantifiable SLA and performance indicators for Dang Kiem inside {activeWorkspace.name}.</p>
              
              {/* Visual custom bar layout */}
              <div className="bg-slate-50 border rounded-xl p-4 space-y-4">
                <span className="text-[10px] font-bold uppercase text-gray-700 block">Workload Performance Meters</span>
                
                <div className="space-y-2 bg-white p-3 rounded-lg border">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span>Throughput Task Assignment:</span>
                    <span className="text-indigo-600 font-extrabold">{activeTasksCount} Active</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.min(activeTasksCount * 15, 100)}%` }} />
                  </div>
                  <span className="text-[9px] text-gray-450">Estimated 30min average completion velocity</span>
                </div>

                <div className="space-y-2 bg-white p-3 rounded-lg border">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span>Task Completion SLA Rate:</span>
                    <span className="text-emerald-600 font-extrabold">92.5% Compliance</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '92.5%' }} />
                  </div>
                  <span className="text-[9px] text-gray-450">Ahead of 85.0% contractual baseline expectations</span>
                </div>

                <div className="space-y-2 bg-white p-3 rounded-lg border">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span>AI Integration Automation Index:</span>
                    <span className="text-purple-600 font-extrabold">85.0%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500 rounded-full" style={{ width: '85%' }} />
                  </div>
                  <span className="text-[9px] text-gray-450">17 workflow templates imported autonomously</span>
                </div>
              </div>

              <div className="bg-indigo-50/20 border border-indigo-150 p-3 rounded-lg text-indigo-900 leading-normal">
                <span className="font-bold block uppercase text-[10px]">Review SLA Sign-off</span>
                <p className="text-[11px]">These analytics are evaluated once per week to automatically adjust client CRM confidence bounds.</p>
              </div>
            </div>
          </DrawerOverlay>
        )}
      </AnimatePresence>

    </div>
  );
};

// Generic Drawer overlay element that matches Atlassian/Linear settings look and feel
interface DrawerOverlayProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const DrawerOverlay: React.FC<DrawerOverlayProps> = ({ title, onClose, children }) => {
  return (
    <div className="fixed inset-0 z-50 flex justify-end select-none">
      {/* Dimmed backdrop */}
      <motion.div 
        id="drawer-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60"
      />
      
      {/* Sliding Content */}
      <motion.div 
        id="drawer-body"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 26, stiffness: 220 }}
        className="w-full max-w-md bg-white border-l border-gray-250 h-screen flex flex-col relative z-10 shadow-2xl"
      >
        {/* Header drawer */}
        <div className="p-4 border-b border-gray-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900 tracking-tight uppercase font-mono">{title}</h3>
          <button 
            id="close-drawer-btn"
            onClick={onClose} 
            className="p-1 text-gray-450 hover:text-gray-700 bg-white border border-gray-200 hover:bg-slate-50 rounded-lg shadow-3xs cursor-pointer transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content body drawer */}
        <div className="flex-1 overflow-y-auto p-5 select-none space-y-4">
          {children}
        </div>

        {/* Footer drawer */}
        <div className="p-4 bg-slate-50 border-t border-gray-200 text-center text-[10px] text-gray-400 font-mono tracking-tight shrink-0 select-none">
          SECURE CONNECTION PROTOCOL • LUTRACK BOS AUTHORIZED GATE
        </div>
      </motion.div>
    </div>
  );
};
