'use client';

import React, { useState } from 'react';
import { 
  Briefcase, 
  Layers, 
  Users, 
  UserCheck, 
  FolderLock, 
  LayoutDashboard, 
  CheckSquare, 
  BookOpen, 
  TrendingUp, 
  HelpCircle, 
  Sparkles, 
  FileText, 
  Layers3,
  Bell,
  Settings2,
  Globe,
  Pin,
  PinOff,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Activity,
  Zap,
  Database,
  CreditCard,
  Sliders,
  SlidersHorizontal,
  FolderDot
} from 'lucide-react';
import { Workspace, WorkspaceMember, WorkspaceRole } from '../lib/types';
import { cn } from '../lib/utils';

interface SidebarProps {
  workspaces: Workspace[];
  activeWorkspace: Workspace;
  onSelectWorkspace: (ws: Workspace) => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  currentMember: WorkspaceMember;
  onRoleSwitch: (role: WorkspaceRole) => void;
  allMembersInWorkspace: WorkspaceMember[];
  unreadNotificationsCount: number;
  onBackToLanding?: () => void;
  
  // Collapsible settings parameters
  sidebarCollapsed?: boolean;
  setSidebarCollapsed?: (c: boolean) => void;
  sidebarPinned?: boolean;
  setSidebarPinned?: (p: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  workspaces,
  activeWorkspace,
  onSelectWorkspace,
  activeTab,
  onSelectTab,
  currentMember,
  onRoleSwitch,
  allMembersInWorkspace,
  unreadNotificationsCount,
  onBackToLanding,
  
  // Collapsible Fallbacks
  sidebarCollapsed = false,
  setSidebarCollapsed,
  sidebarPinned = true,
  setSidebarPinned
}) => {
  const roles: WorkspaceRole[] = ['owner', 'admin', 'manager', 'member', 'guest'];
  
  // Hover preview state: when unpinned and collapsed, hovering expands temporarily
  const [isHovered, setIsHovered] = useState(false);
  
  const isCurrentlyExpanded = !sidebarCollapsed || (isHovered && !sidebarPinned);

  const handleToggleCollapse = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (setSidebarCollapsed) {
      const targetState = !sidebarCollapsed;
      setSidebarCollapsed(targetState);
      // Automatically toggle pinned based on collapse state to keep layout stable
      if (setSidebarPinned) {
        setSidebarPinned(!targetState);
      }
    }
  };

  const handleTogglePin = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (setSidebarPinned) {
      setSidebarPinned(!sidebarPinned);
    }
  };

  // Nav categories & targets helper
  const renderNavItem = (
    tabId: string, 
    label: string, 
    icon: React.ReactNode, 
    badge?: string, 
    badgeStyle?: string
  ) => {
    const isActive = activeTab === tabId;
    
    return (
      <div className="relative group/nav" key={tabId}>
        <button
          onClick={() => onSelectTab(tabId)}
          className={cn(
            "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition duration-200 select-none cursor-pointer",
            isActive
              ? "bg-indigo-50 text-indigo-750 font-bold border-l-2 border-indigo-600"
              : "text-gray-600 hover:bg-slate-50 hover:text-gray-900 font-medium"
          )}
        >
          <div className="flex items-center space-x-3 truncate">
            <span className={cn(isActive ? "text-indigo-650" : "text-gray-400 group-hover/nav:text-gray-650")}>
              {icon}
            </span>
            {isCurrentlyExpanded && <span className="truncate">{label}</span>}
          </div>
          {isCurrentlyExpanded && badge && (
            <span className={cn("text-[8px] px-1.5 py-0.5 rounded-full uppercase font-mono font-bold font-semibold shrink-0-val", badgeStyle || "bg-indigo-100 text-indigo-700")}>
              {badge}
            </span>
          )}
        </button>

        {/* TOOLTIP ON HOVER (Only visible when collapsed and not expanded on hover) */}
        {!isCurrentlyExpanded && (
          <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 bg-slate-900 text-white text-[10px] font-bold font-mono px-2 py-1 rounded shadow-md opacity-0 invisible group-hover/nav:opacity-100 group-hover/nav:visible transition duration-200 z-50 whitespace-nowrap">
            {label} {badge ? `[${badge.toUpperCase()}]` : ''}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside 
      id="lutrack-sidebar" 
      onMouseEnter={() => { if (sidebarCollapsed && !sidebarPinned) setIsHovered(true); }}
      onMouseLeave={() => { if (sidebarCollapsed && !sidebarPinned) setIsHovered(false); }}
      className={cn(
        "bg-white border-r border-gray-250 h-screen flex flex-col fixed left-0 top-0 transition-all duration-300 ease-in-out z-30 select-none",
        isCurrentlyExpanded 
          ? "w-64 shadow-lg" 
          : "w-[4.4rem] shadow-3xs",
        (!sidebarPinned && isHovered) ? "fixed z-50 border-r-2 border-indigo-400" : ""
      )}
    >
      {/* Platform Title - Customizable */}
      <div className="p-4 border-b border-gray-150 flex items-center justify-between min-h-[61px] shrink-0">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-extrabold text-base shadow-3xs shrink-0">
            L
          </div>
          {isCurrentlyExpanded && (
            <span className="font-bold text-xs tracking-tight text-gray-900 uppercase truncate">
              LuTrack <span className="text-[#94a3b8] font-normal italic lowercase text-[10px]">bos</span>
            </span>
          )}
        </div>

        {/* COLLAPSE & PIN WIDGET CONTROLS */}
        {isCurrentlyExpanded && (
          <div className="flex items-center gap-1 shrink-0">
            {/* PIN OPTION BUTTON */}
            <button 
              onClick={handleTogglePin}
              title={sidebarPinned ? "Unpin sidebar (float on hover)" : "Pin sidebar to page"}
              className="p-1 hover:bg-slate-100 rounded text-gray-400 hover:text-gray-700 transition"
            >
              {sidebarPinned ? <Pin className="h-3.5 w-3.5 text-indigo-600" /> : <PinOff className="h-3.5 w-3.5" />}
            </button>
            
            {/* COLLAPSE ARROW BUTTON */}
            <button 
              onClick={handleToggleCollapse}
              title="Collapse workstation sidebar menu"
              className="p-1 hover:bg-slate-100 rounded text-gray-400 hover:text-gray-700 transition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        )}

        {!isCurrentlyExpanded && (
          <button 
            onClick={handleToggleCollapse}
            title="Expand workstation sidebar menu"
            className="p-1 mx-auto hover:bg-slate-100 rounded text-indigo-600 transition"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Workspace Selector */}
      <div className="p-3.5 border-b border-gray-150 shrink-0">
        {isCurrentlyExpanded ? (
          <>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2 px-1 font-mono">
              Workspace Context
            </label>
            <div className="relative">
              <select
                id="workspace-selector"
                className="w-full bg-[#FAFAFA] border border-gray-200 hover:border-gray-300 text-gray-800 text-[11px] font-bold py-1.5 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer shadow-3xs uppercase tracking-wide"
                value={activeWorkspace?.id}
                onChange={(e) => {
                  const selected = workspaces.find(w => w.id === e.target.value);
                  if (selected) onSelectWorkspace(selected);
                }}
              >
                {workspaces.map((ws) => (
                  <option key={ws.id} value={ws.id}>
                    🏢 {ws.name.substring(0, 16)}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[9.5px] text-gray-400 mt-1.5 line-clamp-1 italic text-center px-1">
              {activeWorkspace?.description}
            </p>
          </>
        ) : (
          <div className="h-7 w-7 rounded-full bg-slate-100 text-slate-800 font-bold border border-slate-200 flex items-center justify-center text-xs mx-auto uppercase" title={activeWorkspace?.name}>
            {activeWorkspace?.name.substring(0, 1)}
          </div>
        )}
      </div>

      {/* Main Navigation Modules with customized structures */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-4">
        
        {/* CATEGORY 1: CORE OPERATIONS */}
        <div className="space-y-1">
          {isCurrentlyExpanded && (
            <div className="text-[9.5px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-1.5 font-mono">
              Core Operations
            </div>
          )}
          {renderNavItem('dashboard', 'Overview Dashboard', <LayoutDashboard className="h-4 w-4" />)}
          {renderNavItem('tasks', 'Execution Engine', <CheckSquare className="h-4 w-4" />, 'core', 'bg-indigo-100 text-indigo-700')}
          {renderNavItem('clients', 'CRM Gate', <Users className="h-4 w-4" />)}
          {renderNavItem('projects', 'Project Matrices', <Briefcase className="h-4 w-4" />, 'sla', 'bg-emerald-50 text-emerald-800')}
          {renderNavItem('wiki', 'Knowledge Hub', <BookOpen className="h-4 w-4" />)}
          {renderNavItem('reporting', 'SLA Analytics Desk', <TrendingUp className="h-4 w-4" />, 'live', 'bg-purple-100 text-purple-700')}
          {renderNavItem('ai', 'BOS AI Co-pilot', <Sparkles className="h-4 w-4 text-emerald-600" />, 'ai', 'bg-emerald-600 text-white')}
        </div>

        {/* CATEGORY 2: WORKSPACE GOVERNANCE */}
        <div className="space-y-1">
          {isCurrentlyExpanded && (
            <div className="text-[9.5px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-1.5 font-mono">
              Workspace Ops
            </div>
          )}
          {renderNavItem('operations', 'Workspace Governance', <FolderDot className="h-4 w-4" />, 'admin', 'bg-red-50 text-red-800')}
          {renderNavItem('members', 'Staff & Recruitment', <UserCheck className="h-4 w-4" />)}
          {renderNavItem('teams', 'Resource Balancer', <SlidersHorizontal className="h-4 w-4" />)}
          {renderNavItem('rbac', 'Access Clearance', <FolderLock className="h-4 w-4" />)}
          {renderNavItem('audits', 'Immutable Audit Trails', <Activity className="h-4 w-4" />)}
        </div>

        {/* CATEGORY 3: PERSONAL DIRECTIVES */}
        <div className="space-y-1">
          {isCurrentlyExpanded && (
            <div className="text-[9.5px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-1.5 font-mono">
              Personal Space
            </div>
          )}
          {renderNavItem('tasks-assigned', 'My Tasks Inbox', <CheckSquare className="h-4 w-4 text-indigo-650" />)}
          {renderNavItem('productivity', 'Cognitive Focus Clock', <Zap className="h-4 w-4" />)}
          {renderNavItem('profile-settings', 'Workstation settings', <Settings2 className="h-4 w-4" />)}
        </div>

        {/* CATEGORY 4: SYSTEM CONNECTIONS */}
        <div className="space-y-1">
          {isCurrentlyExpanded && (
            <div className="text-[9.5px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-1.5 font-mono">
              System Portals
            </div>
          )}
          {renderNavItem('integrations', 'Database & API Hubs', <Database className="h-4 w-4" />)}
          {renderNavItem('billing', 'Financial Quotas Desk', <CreditCard className="h-4 w-4" />)}
        </div>

        {/* SWITCHER FOR TESTING DEMOS ROLES */}
        {isCurrentlyExpanded && (
          <div className="pt-2 px-1">
            <div className="bg-[#FAFAFA] p-3 rounded-xl border border-gray-150 space-y-2">
              <div className="flex items-center justify-between text-[10.5px] text-gray-500">
                <span className="flex items-center gap-1 font-medium font-mono">
                  <FolderLock className="h-3.5 w-3.5 text-gray-400" /> ACTIVE ROLE
                </span>
                <span className="text-[9px] font-mono select-none px-1.5 py-0.5 rounded capitalize bg-indigo-50 text-indigo-800 border border-indigo-100 font-bold">
                  {currentMember.role}
                </span>
              </div>

              <div className="mt-1">
                <label className="text-[8.5px] text-gray-400 block mb-1 font-bold uppercase tracking-wider font-mono">
                  Identity Perspective:
                </label>
                <select
                  id="role-switch-selector"
                  value={currentMember.role}
                  onChange={(e) => onRoleSwitch(e.target.value as WorkspaceRole)}
                  className="w-full bg-white border border-gray-250 text-[10px] py-1 px-1.5 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer font-bold uppercase text-gray-600 outline-none"
                >
                  {roles.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

      </nav>

      {/* Return Home page */}
      {onBackToLanding && isCurrentlyExpanded && (
        <div className="px-3 pb-3 shrink-0">
          <button
            id="back-to-website-btn"
            onClick={onBackToLanding}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 border border-blue-200 hover:bg-gray-50 text-xs font-bold text-gray-750 bg-white rounded-lg transition-all shadow-3xs cursor-pointer hover:border-indigo-300"
          >
            <Globe className="h-3.5 w-3.5 text-indigo-650 animate-pulse" />
            <span>Return to Landing</span>
          </button>
        </div>
      )}

      {/* Logged in Identity Footer */}
      <div 
        id="sidebar-identity-footer"
        onClick={() => onSelectTab('profile-settings')}
        className={cn(
          "p-3.5 border-t border-gray-200 cursor-pointer transition-all duration-250 flex items-center justify-between group shrink-0 min-h-[61px] overflow-hidden",
          activeTab === 'profile-settings' ? "bg-indigo-50/25 text-indigo-850" : "bg-gray-50 hover:bg-gray-100"
        )}
        title="Access My Profile & Settings Control"
      >
        <div className="flex items-center gap-3 min-w-0">
          {currentMember.avatar_url ? (
            <img 
              id="user-avatar" 
              src={currentMember.avatar_url} 
              alt={currentMember.name} 
              className="h-8 w-8 rounded-full border border-gray-200 object-cover shadow-3xs shrink-0" 
            />
          ) : (
            <div className="h-8 w-8 rounded-full bg-indigo-150 text-indigo-800 flex items-center justify-center font-bold text-xs uppercase shadow-3xs shrink-0">
              {currentMember.name.substring(0, 2)}
            </div>
          )}
          {isCurrentlyExpanded && (
            <div className="min-w-0 leading-tight">
              <p className="text-xs font-bold text-gray-900 truncate group-hover:text-indigo-650 transition-colors">
                {currentMember.name}
              </p>
              <p className="text-[10px] text-gray-400 truncate">{currentMember.email}</p>
            </div>
          )}
        </div>
        {isCurrentlyExpanded && (
          <Settings2 className="h-4 w-4 text-gray-400 group-hover:text-indigo-650 group-hover:rotate-45 transition duration-300 shrink-0 ml-1" />
        )}
      </div>
    </aside>
  );
};
