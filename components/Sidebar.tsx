import React from 'react';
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
  Bell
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
  unreadNotificationsCount
}) => {
  const roles: WorkspaceRole[] = ['owner', 'admin', 'manager', 'member', 'guest'];

  return (
    <aside 
      id="lutrack-sidebar" 
      className="w-64 border-r border-gray-200 bg-white h-screen flex flex-col fixed left-0 top-0 z-30 shadow-3xs"
    >
      {/* Platform Title - Bento style */}
      <div className="p-4 border-b border-gray-100 flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-extrabold text-base shadow-3xs">
          L
        </div>
        <span className="font-bold text-sm tracking-tight text-gray-900 uppercase">
          LuTrack <span className="text-gray-400 font-normal italic lowercase">bos</span>
        </span>
      </div>

      {/* Workspace Selector */}
      <div className="p-4 border-b border-gray-100">
        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2 px-1">
          Active Workspace
        </label>
        <div className="relative">
          <select
            id="workspace-selector"
            className="w-full bg-[#FAFAFA] border border-gray-200 hover:border-gray-300 text-gray-800 text-xs font-semibold py-1.5 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer shadow-3xs"
            value={activeWorkspace.id}
            onChange={(e) => {
              const selected = workspaces.find(w => w.id === e.target.value);
              if (selected) onSelectWorkspace(selected);
            }}
          >
            {workspaces.map((ws) => (
              <option key={ws.id} value={ws.id}>
                🏢 {ws.name}
              </option>
            ))}
          </select>
        </div>
        <p className="text-[10px] text-gray-400 mt-1.5 line-clamp-1 italic text-center px-1">
          {activeWorkspace.description}
        </p>
      </div>

      {/* Main Navigation Modules */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-2">
          Execution
        </div>

        <button
          id="nav-tab-dashboard"
          onClick={() => onSelectTab('dashboard')}
          className={cn(
            "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
            activeTab === 'dashboard'
              ? "bg-gray-100 text-indigo-600 font-medium border-l-2 border-indigo-600"
              : "text-gray-600 hover:bg-gray-50 font-normal"
          )}
        >
          <div className="flex items-center space-x-3">
            <LayoutDashboard className="h-4 w-4" />
            <span>Overview Dashboard</span>
          </div>
        </button>

        <button
          id="nav-tab-tasks"
          onClick={() => onSelectTab('tasks')}
          className={cn(
            "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
            activeTab === 'tasks'
              ? "bg-gray-100 text-indigo-600 font-medium border-l-2 border-indigo-600"
              : "text-gray-600 hover:bg-gray-50 font-normal"
          )}
        >
          <div className="flex items-center space-x-3">
            <CheckSquare className="h-4 w-4" />
            <span>Task Engine</span>
          </div>
          <span className="text-[9px] bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full">
            Core
          </span>
        </button>

        <button
          id="nav-tab-clients"
          onClick={() => onSelectTab('clients')}
          className={cn(
            "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
            activeTab === 'clients'
              ? "bg-gray-100 text-indigo-600 font-medium border-l-2 border-indigo-600"
              : "text-gray-600 hover:bg-gray-50 font-normal"
          )}
        >
          <div className="flex items-center space-x-3">
            <Users className="h-4 w-4" />
            <span>Client CRM</span>
          </div>
        </button>

        <button
          id="nav-tab-wiki"
          onClick={() => onSelectTab('wiki')}
          className={cn(
            "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
            activeTab === 'wiki'
              ? "bg-gray-100 text-indigo-600 font-medium border-l-2 border-indigo-600"
              : "text-gray-600 hover:bg-gray-50 font-normal"
          )}
        >
          <div className="flex items-center space-x-3">
            <BookOpen className="h-4 w-4" />
            <span>Knowledge Hub</span>
          </div>
        </button>

        <div className="pt-4">
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-2">
            Intelligence
          </div>
          <button
            id="nav-tab-ai"
            onClick={() => onSelectTab('ai')}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
              activeTab === 'ai'
                ? "bg-emerald-50 text-emerald-800 border-l-2 border-emerald-600 font-semibold"
                : "text-gray-600 hover:bg-emerald-50/30 font-normal border border-transparent"
            )}
          >
            <div className="flex items-center space-x-3">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>BOS AI Co-pilot</span>
            </div>
            <span className="text-[8px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">
              Live
            </span>
          </button>
        </div>

        <div className="pt-4">
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-2">
            Governance
          </div>
          <div className="bg-[#FAFAFA] p-3 rounded-xl border border-gray-200/50 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-gray-500">
              <span className="flex items-center gap-1 font-medium">
                <FolderLock className="h-3.5 w-3.5 text-gray-400" /> RBAC Role
              </span>
              <span className="text-[9px] font-mono select-none px-1.5 py-0.5 rounded capitalize bg-indigo-50 text-indigo-800 border border-indigo-100 font-bold">
                {currentMember.role}
              </span>
            </div>

            {/* Simulated Perspective RBAC option */}
            <div className="mt-1">
              <label className="text-[9px] text-gray-400 block mb-1 font-semibold uppercase tracking-wider">
                Perspective Switcher:
              </label>
              <select
                id="role-switch-selector"
                value={currentMember.role}
                onChange={(e) => onRoleSwitch(e.target.value as WorkspaceRole)}
                className="w-full bg-white border border-gray-250 text-[10px] py-1 px-2 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer font-bold uppercase text-gray-605"
              >
                {roles.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </nav>

      {/* Logged in Identity Footer */}
      <div className="p-4 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center gap-3">
          {currentMember.avatar_url ? (
            <img 
              id="user-avatar" 
              src={currentMember.avatar_url} 
              alt={currentMember.name} 
              className="h-8.5 w-8.5 rounded-full border border-gray-200 object-cover shadow-3xs" 
            />
          ) : (
            <div className="h-8.5 w-8.5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs uppercase shadow-3xs">
              DK
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-gray-900 truncate">{currentMember.name}</p>
            <p className="text-[10px] text-gray-400 truncate">{currentMember.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
