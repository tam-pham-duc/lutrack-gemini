import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Hourglass, 
  CheckCircle2, 
  User, 
  Activity, 
  DollarSign, 
  Plus, 
  CornerDownRight, 
  ActivitySquare,
  Sparkles,
  TrendingUp,
  TrendingDown,
  X,
  Briefcase,
  Clock,
  MessageSquare
} from 'lucide-react';
import { Task, Project, Client, ActivityLog, WorkspaceMember, TaskStatus } from '../lib/types';
import { cn } from '../lib/utils';
import { GenericComments } from './GenericComments';
import { UnifiedTaskStore } from '../lib/taskStore';

interface BentoDashboardProps {
  tasks: Task[];
  projects: Project[];
  clients: Client[];
  members: WorkspaceMember[];
  activityLogs: ActivityLog[];
  statuses: TaskStatus[];
  onAddTaskClick: () => void;
  onAddProjectClick: () => void;
  onSelectTab: (tab: string) => void;
  selectedProjectFilter: string;
  setSelectedProjectFilter: (id: string) => void;
  currentMember?: WorkspaceMember;
}

export const BentoDashboard: React.FC<BentoDashboardProps> = ({
  tasks,
  projects,
  clients,
  members,
  activityLogs,
  statuses,
  onAddTaskClick,
  onAddProjectClick,
  onSelectTab,
  selectedProjectFilter,
  setSelectedProjectFilter,
  currentMember
}) => {
  const currentDate = new Date('2026-05-20'); // Mocking current system date
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Helpers to get specific status names and elements
  const getStatusLabel = (statusId: string) => {
    return statuses.find(s => s.id === statusId)?.label || 'Unknown';
  };

  const getStatusColor = (statusId: string) => {
    return statuses.find(s => s.id === statusId)?.color || 'bg-slate-100 border-slate-200 text-slate-700';
  };

  const isCompletedStatus = (statusId: string) => {
    const s = statuses.find(st => st.id === statusId);
    if (!s) return false;
    const name = s.name.toLowerCase();
    const label = s.label.toLowerCase();
    return name.includes('complete') || label.includes('complete') || label.includes('done') || label.includes('finish');
  };

  const isBlockedStatus = (statusId: string) => {
    const s = statuses.find(st => st.id === statusId);
    if (!s) return false;
    const name = s.name.toLowerCase();
    const label = s.label.toLowerCase();
    return name.includes('block') || label.includes('block') || label.includes('hold');
  };

  // Operational Question 1: What is overdue?
  const overdueTasks = tasks.filter(t => {
    if (!t.due_date) return false;
    const taskDueDate = new Date(t.due_date);
    return taskDueDate < currentDate && !isCompletedStatus(t.status_id);
  });

  // Operational Question 2: What is blocked?
  const blockedTasks = tasks.filter(t => {
    return isBlockedStatus(t.status_id) || t.blocked_by_ids.length > 0;
  });

  // Operational Question 3: Who is overloaded?
  const memberWorkload = members.map(m => {
    const assignedTasks = tasks.filter(t => 
      t.assignee_ids.includes(m.id) && 
      !isCompletedStatus(t.status_id)
    );
    const totalPriorityScore = assignedTasks.reduce((acc, t) => {
      let score = 1;
      if (t.priority === 'medium') score = 2;
      if (t.priority === 'high') score = 3;
      if (t.priority === 'urgent') score = 5;
      return acc + score;
    }, 0);

    return {
      member: m,
      count: assignedTasks.length,
      score: totalPriorityScore,
      isOverloaded: totalPriorityScore >= 8 // Threshold of overload based on weight
    };
  });

  // Operational Question 4: Productive Analytics by Project
  const projectMetrics = projects.map(p => {
    const projectTasks = tasks.filter(t => t.project_id === p.id);
    const completedTasksCount = projectTasks.filter(t => isCompletedStatus(t.status_id)).length;
    const totalCount = projectTasks.length;
    const percentage = totalCount > 0 ? Math.round((completedTasksCount / totalCount) * 100) : 0;
    
    // Evaluate operational risk if budget is tight or tasks are overdue
    const hasOverdueTasks = projectTasks.some(t => {
      if (!t.due_date) return false;
      const tDue = new Date(t.due_date);
      return tDue < currentDate && !isCompletedStatus(t.status_id);
    });

    const isAtRisk = hasOverdueTasks || p.status === 'on_hold';

    return {
      project: p,
      percentage,
      totalCount,
      completedTasksCount,
      isAtRisk
    };
  });

  // Recent changes ticker
  const recentActivities = activityLogs.slice(0, 5);

  return (
    <div id="bento-dashboard-root" className="space-y-6">
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 pb-5 gap-4">
        <div>
          <h2 className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-1 font-mono">WORKSPACE INTEL</h2>
          <h1 className="text-2xl font-bold text-[#1A1A1A] tracking-tight flex items-center gap-2">
            Overview Dashboard
          </h1>
          <p className="text-sm text-gray-500">
            Real-time operations metrics, timeline risks, and high-density tracking systems.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            id="quick-add-project-btn"
            onClick={onAddProjectClick}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors shadow-2xs"
          >
            <Plus className="h-3.5 w-3.5 text-indigo-600" />
            New CRM Project
          </button>
          <button
            id="quick-add-task-btn"
            onClick={onAddTaskClick}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-all shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            File Task
          </button>
        </div>
      </div>

      {/* Numerical Quick KPI highlights in Bento style */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Overdue Backlog */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center justify-between shadow-sm transition-all hover:shadow-md">
          <div className="space-y-1">
            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Overdue Backlog</p>
            <p className={cn("text-3xl font-extrabold tracking-tight", overdueTasks.length > 0 ? "text-rose-600" : "text-[#1A1A1A]")}>
              {overdueTasks.length}
            </p>
            <p className="text-[10px] text-gray-500 font-medium">Require immediate review</p>
          </div>
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center">
            <AlertTriangle className="h-5 w-5 text-rose-500" />
          </div>
        </div>

        {/* KPI 2: Active Blockers */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center justify-between shadow-sm transition-all hover:shadow-md">
          <div className="space-y-1">
            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Active Blockers</p>
            <p className={cn("text-3xl font-extrabold tracking-tight", blockedTasks.length > 0 ? "text-amber-600" : "text-[#1A1A1A]")}>
              {blockedTasks.length}
            </p>
            <p className="text-[10px] text-gray-500 font-medium">Interrupted pipelines</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center">
            <Hourglass className="h-5 w-5 text-amber-500" />
          </div>
        </div>

        {/* KPI 3: Premium Deep Indigo Accent Bento (BENTO 2 style from Mockup) */}
        <div className="bg-indigo-950 text-white rounded-xl shadow-lg p-5 flex flex-col justify-between relative overflow-hidden group hover:shadow-xl transition-all min-h-[110px]">
          <div className="absolute top-0 right-0 p-4 opacity-10 transition-transform group-hover:scale-110">
            <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M13 10V3L4 14h7v7l9-11h-7z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="z-10">
            <p className="text-indigo-300 text-[10px] font-bold uppercase tracking-widest">Active Load</p>
            <p className="text-3xl font-extrabold tracking-tight mt-1">
              {tasks.filter(t => t.status_id !== statuses.find(s => s.name === 'completed')?.id).length} items
            </p>
          </div>
          <p className="text-[10px] text-indigo-200 mt-2 z-10 italic">High capacity production</p>
        </div>

        {/* KPI 4: CRM Partners */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center justify-between shadow-sm transition-all hover:shadow-md">
          <div className="space-y-1">
            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">CRM Partners</p>
            <p className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">
              {clients.length}
            </p>
            <p className="text-[10px] text-gray-500 font-medium">Enterprise associations</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
            <User className="h-5 w-5 text-emerald-500" />
          </div>
        </div>
      </div>

      {/* High density Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Bento Cell 1: Overdue Task List (Question 1) */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 flex flex-col justify-between shadow-sm min-h-[340px] lg:col-span-2 hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-[#1A1A1A] text-sm flex items-center gap-2">
                  <AlertTriangle className="h-4.5 w-4.5 text-rose-500" />
                  Overdue Operational Backlog
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">Which critical operations have missed their timeline markers?</p>
              </div>
              <span className="text-[9px] bg-rose-50 text-rose-700 border border-rose-200/50 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
                Immediate Action
              </span>
            </div>
            
            {overdueTasks.length === 0 ? (
              <div className="py-16 text-center text-gray-400 text-xs">
                🎉 No overdue items inside this workspace! All system timelines are green.
              </div>
            ) : (
              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {overdueTasks.map(t => (
                  <div key={t.id} className="p-3 bg-rose-50/30 hover:bg-rose-50/70 border border-rose-100/60 rounded-xl flex items-center justify-between transition-all">
                    <div>
                      <p className="text-xs font-bold text-[#1A1A1A] line-clamp-1">{t.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-rose-700 font-semibold font-mono">
                          Due Date: {t.due_date}
                        </span>
                        <span className="text-gray-300">•</span>
                        <span className={cn("text-[9px] px-2 py-0.2 select-none border rounded uppercase font-bold", getStatusColor(t.status_id))}>
                          {getStatusLabel(t.status_id)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onSelectTab('tasks')}
                      className="text-xs text-rose-700 hover:text-rose-900 font-bold flex items-center gap-1"
                    >
                      Resolve &rarr;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bento Cell 2: Blocked/Dependent Pipelines (Question 2) */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 flex flex-col justify-between shadow-sm min-h-[340px] hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-[#1A1A1A] text-sm flex items-center gap-2">
                  <Hourglass className="h-4.5 w-4.5 text-amber-500" />
                  Blocked Pipelines
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">What is currently obstructed?</p>
              </div>
              <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-200/50 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
                Blockers
              </span>
            </div>
            
            {blockedTasks.length === 0 ? (
              <div className="py-16 text-center text-gray-400 text-xs">
                🤝 No active blockades detected. Operations are flowing smoothly.
              </div>
            ) : (
              <div className="space-y-3 max-h-[200px] overflow-y-auto pr-1">
                {blockedTasks.map(t => (
                  <div key={t.id} className="p-3 bg-gray-50 hover:bg-gray-100/85 border border-gray-200/50 rounded-xl">
                    <p className="text-xs font-bold text-[#1A1A1A] line-clamp-1">{t.title}</p>
                    {t.blocked_by_ids.length > 0 && (
                      <div className="mt-2 flex items-center text-[10px] text-amber-700 gap-1.5 bg-amber-50/50 p-2 rounded-lg border border-amber-100/50 font-medium">
                        <CornerDownRight className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          Blocked by: {UnifiedTaskStore.getTask(t.blocked_by_ids[0])?.title || 'Another task'}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button 
            onClick={() => onSelectTab('tasks')}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-bold self-start mt-3"
          >
            Review dependencies &rarr;
          </button>
        </div>

        {/* Bento Cell 3: Team Workload overloading check (Question 3) */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-[#1A1A1A] text-sm flex items-center gap-2">
                  <User className="h-4.5 w-4.5 text-indigo-500" />
                  Team Governance
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">Who is currently overloaded?</p>
              </div>
              <span className="text-[9px] bg-indigo-50 text-indigo-700 border border-indigo-200/50 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
                Workforce pulse
              </span>
            </div>

            <div className="space-y-4">
              {memberWorkload.map(({ member, count, score, isOverloaded }) => (
                <div key={member.id} className="flex items-center justify-between pb-1">
                  <div className="flex items-center gap-3">
                    {member.avatar_url ? (
                      <img src={member.avatar_url} alt={member.name} className="h-8.5 w-8.5 rounded-full object-cover border border-gray-200 shadow-3xs" />
                    ) : (
                      <div className="h-8.5 w-8.5 rounded-full bg-indigo-50 border border-indigo-150 text-indigo-700 flex items-center justify-center font-bold text-xs uppercase shadow-3xs">
                        {member.name[0]}
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-bold text-[#1A1A1A]">{member.name}</p>
                      <p className="text-[10px] text-gray-400">{count} pending tasks</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="w-16 bg-gray-100 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={cn("h-full rounded-full transition-all", isOverloaded ? 'bg-red-500' : 'bg-indigo-500')}
                        style={{ width: `${Math.min((score / 12) * 100, 100)}%` }}
                      />
                    </div>
                    <span className={cn(
                      "text-[9px] font-bold px-1.5 py-0.5 rounded font-mono tracking-tight",
                      isOverloaded ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600"
                    )}>
                      {isOverloaded ? 'HIGH' : 'SAFE'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center border-t border-gray-100 pt-4">
            <div className="flex -space-x-2.5">
              {members.slice(0, 4).map((m, i) => (
                <div key={m.id} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[9px] font-bold shadow-3xs">
                  {m.avatar_url ? (
                    <img src={m.avatar_url} alt={m.name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    m.name.slice(0, 2).toUpperCase()
                  )}
                </div>
              ))}
              {members.length > 4 && (
                <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-[9px] font-bold text-gray-600 shadow-3xs">
                  +{members.length - 4}
                </div>
              )}
            </div>
            <span className="text-[10px] text-gray-400 mt-2 uppercase tracking-widest font-bold font-mono">Active Labor Force</span>
          </div>
        </div>

        {/* Bento Cell 4: Project Risk Management (Question 4) */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm md:col-span-2 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
            <div>
              <h3 className="font-bold text-[#1A1A1A] text-sm flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-emerald-500" />
                Project Execution Risk Matrix
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">Which active projects are carrying risk factors?</p>
            </div>
            <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200/50 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
              Execution Risk
            </span>
          </div>

          <div className="space-y-4 max-h-[290px] overflow-y-auto pr-1">
            {projectMetrics.map(({ project, percentage, totalCount, isAtRisk }) => (
              <div 
                key={project.id} 
                onClick={() => setSelectedProject(project)}
                className="p-4 hover:bg-indigo-50/25 rounded-xl border border-gray-150 hover:border-indigo-200 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all cursor-pointer group active:scale-[0.99]"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-[#1A1A1A] truncate">{project.name}</h4>
                    {isAtRisk ? (
                      <span className="text-[8px] bg-rose-50 text-rose-700 border border-rose-200 rounded px-1.5 py-0.2 font-extrabold uppercase shrink-0 font-mono">
                        At Risk
                      </span>
                    ) : (
                      <span className="text-[8px] bg-emerald-50 text-emerald-700 border border-emerald-200 rounded px-1.5 py-0.2 font-extrabold uppercase shrink-0 font-mono">
                        Healthy
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">
                    {project.description}
                  </p>
                </div>

                <div className="flex items-center gap-6 justify-between md:justify-end">
                  {/* Progress info */}
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-705 font-mono">{percentage}%</span>
                    <p className="text-[10px] text-gray-400">{totalCount} total tasks</p>
                    <div className="w-16 bg-gray-100 h-1 rounded-full overflow-hidden mt-1 ml-auto">
                      <div className="h-full bg-emerald-500" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>

                  {/* Budget info */}
                  {project.budget !== undefined && (
                    <div className="text-right border-l border-gray-100 pl-4 w-28 shrink-0">
                      <span className="text-xs font-bold text-slate-705 flex items-center justify-end gap-0.5 font-mono">
                        <DollarSign className="h-3.5 w-3.5 text-gray-400" />
                        {project.budget.toLocaleString('en-US')}
                      </span>
                      <p className="text-[10px] text-gray-400">Project Budget</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bento Cell 5: What changed today? Real-time Operational Stream (Question 5) */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm lg:col-span-3 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
            <div>
              <h3 className="font-bold text-[#1A1A1A] text-sm flex items-center gap-2">
                <ActivitySquare className="h-4.5 w-4.5 text-indigo-600" />
                What changed today?
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">Real-time workspace activity feed</p>
            </div>
            <span className="text-[9px] bg-gray-100 text-gray-600 border border-gray-200 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
              Operational Stream
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentActivities.map((log) => (
              <div key={log.id} className="p-3 bg-gray-50/50 border border-gray-150 rounded-xl flex items-start gap-2.5 hover:bg-gray-100/50 transition-colors">
                <div className="bg-indigo-50 border border-indigo-150 text-indigo-700 h-6.5 w-6.5 rounded-full flex items-center justify-center shrink-0 mt-0.5 shadow-3xs">
                  <span className="text-[10px] font-extrabold uppercase">{log.user_name[0]}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-600 leading-relaxed">
                    <span className="font-extrabold text-[#1A1A1A]">{log.user_name}</span> {log.action}{' '}
                    <span className="font-semibold text-gray-700 block truncate">{log.target_name}</span>
                  </p>
                  <p className="text-[9px] text-gray-400 mt-1 font-mono" suppressHydrationWarning>
                    {new Date(log.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-5">
            <div className="p-3.5 bg-indigo-50/30 border border-dashed border-indigo-200/60 rounded-xl">
              <div className="text-[9px] font-bold text-indigo-700 uppercase tracking-widest mb-1 font-mono">AI OPERATIONS ADVISOR</div>
              <p className="text-[11px] text-slate-705 italic leading-relaxed">
                Notice: {blockedTasks.length} tasks are currently flagged with dependencies blocked. Select the **BOS AI Co-pilot** tab to resolve resource bottlenecks.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Dynamic Project Details & Polymorphic Comments Modal */}
      {selectedProject && (
        <div 
          id="project-comments-modal" 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
          onClick={() => setSelectedProject(null)}
        >
          <div 
            className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] md:max-h-[80vh] transition-all transform scale-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <Briefcase className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest font-mono">POLYMORPHIC ANNOTATION TARGET</div>
                  <h3 className="font-bold text-slate-800 text-sm truncate max-w-[280px]">{selectedProject.name}</h3>
                </div>
              </div>
              <button 
                onClick={() => setSelectedProject(null)}
                className="p-1 px-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body / Info */}
            <div className="p-5 overflow-y-auto space-y-4">
              <div className="space-y-1 bg-slate-50 p-3.5 border border-slate-100/70 rounded-xl">
                <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Scope Objective Description</span>
                <p className="text-xs text-slate-600 leading-relaxed">{selectedProject.description || 'No detailed scope filed yet.'}</p>
              </div>

              {/* Grid detail */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="bg-slate-50 p-2.5 border border-slate-100/70 rounded-xl text-center">
                  <span className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Budget Allocation</span>
                  <span className="text-xs font-bold text-slate-700 font-mono block mt-0.5">
                    ${selectedProject.budget?.toLocaleString() || 'N/A'}
                  </span>
                </div>
                <div className="bg-slate-50 p-2.5 border border-slate-100/70 rounded-xl text-center">
                  <span className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Status State</span>
                  <span className="text-[10px] font-semibold text-indigo-800 bg-indigo-50 border border-indigo-100 rounded px-2 py-0.5 mt-1 inline-block uppercase font-mono">
                    {selectedProject.status}
                  </span>
                </div>
              </div>

              {/* Polymorphic Comments Component */}
              <div className="border-t border-slate-100 pt-4">
                <GenericComments
                  workspaceId={selectedProject.workspace_id}
                  targetType="project"
                  targetId={selectedProject.id}
                  currentMemberId={currentMember?.id || 'mem-dang'}
                  currentMemberName={currentMember?.name || 'Dang Kiem'}
                  currentMemberAvatar={currentMember?.avatar_url}
                />
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
