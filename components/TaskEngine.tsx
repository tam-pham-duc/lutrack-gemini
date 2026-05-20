import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  List, 
  Clock, 
  Table as TableIcon, 
  Check, 
  ChevronRight, 
  Trash2, 
  MessageSquare, 
  AlertOctagon, 
  UserPlus, 
  Cpu, 
  Link2,
  CalendarDays,
  X,
  Sparkles,
  ArrowRight,
  Sliders,
  Settings,
  GripVertical,
  Lock
} from 'lucide-react';
import { Task, Project, Client, WorkspaceMember, TaskStatus, Comment } from '../lib/types';
import { cn } from '../lib/utils';
import { generateId } from '../lib/store';
import { GenericComments } from './GenericComments';

interface TaskEngineProps {
  tasks: Task[];
  projects: Project[];
  clients: Client[];
  members: WorkspaceMember[];
  statuses: TaskStatus[];
  comments: Comment[];
  currentMember: WorkspaceMember;
  onAddTask: (task: Omit<Task, 'id' | 'workspace_id' | 'created_at' | 'updated_at' | 'created_by'>) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onAddComment: (targetId: string, content: string) => void;
  onAddStatus: (name: string, color: string, order: number) => Promise<{ success: boolean; error?: string }>;
  onUpdateStatus: (id: string, name: string, color: string, order: number) => Promise<{ success: boolean; error?: string }>;
  onDeleteStatus: (id: string) => Promise<{ success: boolean; error?: string }>;
  onReorderStatuses: (newOrderedStatuses: TaskStatus[]) => Promise<{ success: boolean; error?: string }>;
}

const STATUS_COLORS = [
  { name: 'Slate Gray', value: 'bg-slate-100 border-slate-200 text-slate-705' },
  { name: 'Ocean Blue', value: 'bg-blue-100 border-blue-200 text-blue-850' },
  { name: 'Warm Amber', value: 'bg-amber-100 border-amber-200 text-amber-850' },
  { name: 'Alert Rose', value: 'bg-rose-100 border-rose-200 text-rose-850' },
  { name: 'Vibrant Teal', value: 'bg-teal-100 border-teal-200 text-teal-850' },
  { name: 'Fresh Emerald', value: 'bg-emerald-100 border-emerald-200 text-emerald-850' },
  { name: 'Luxe Indigo', value: 'bg-indigo-100 border-indigo-200 text-indigo-850' },
  { name: 'Royal Violet', value: 'bg-purple-100 border-purple-200 text-purple-850' },
];

const getStatusColor = (statusId: string, statusList: TaskStatus[] = []) => {
  const found = statusList.find(s => s.id === statusId);
  if (found && found.color) {
    return found.color;
  }
  const normalized = statusId.toLowerCase();
  if (normalized.includes('completed')) {
    return 'bg-emerald-105 border-emerald-200 text-emerald-800';
  }
  if (normalized.includes('blocked')) {
    return 'bg-rose-105 border-rose-200 text-rose-800';
  }
  if (normalized.includes('progress')) {
    return 'bg-amber-105 border-amber-200 text-amber-800';
  }
  if (normalized.includes('todo')) {
    return 'bg-blue-105 border-blue-200 text-blue-800';
  }
  return 'bg-slate-105 border-slate-200 text-slate-700';
};

export const TaskEngine: React.FC<TaskEngineProps> = ({
  tasks,
  projects,
  clients,
  members,
  statuses,
  comments,
  currentMember,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onAddComment,
  onAddStatus,
  onUpdateStatus,
  onDeleteStatus,
  onReorderStatuses,
}) => {
  const sortedStatuses = [...statuses].sort((a, b) => a.order - b.order);

  const isTaskCompleted = (taskToCheck: Task) => {
    const status = statuses.find(s => s.id === taskToCheck.status_id);
    if (!status) return false;
    const normalized = (status.name || status.label || '').toLowerCase();
    return normalized === 'completed' || normalized === 'done' || normalized === 'finished';
  };

  const [draggedStatusIndex, setDraggedStatusIndex] = useState<number | null>(null);
  const [dragOverStatusIndex, setDragOverStatusIndex] = useState<number | null>(null);

  const [taskView, setTaskView] = useState<'list' | 'kanban' | 'timeline' | 'calendar' | 'table'>('kanban');
  const [searchTerm, setSearchTerm] = useState('');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  
  // Dialog controls
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  // Custom status manager state variables
  const [isStatusManagerOpen, setIsStatusManagerOpen] = useState(false);
  const [isCreatingStatus, setIsCreatingStatus] = useState(false);
  const [editingStatusId, setEditingStatusId] = useState<string | null>(null);
  const [statusFormName, setStatusFormName] = useState('');
  const [statusFormColor, setStatusFormColor] = useState(STATUS_COLORS[0].value);
  const [statusFormOrder, setStatusFormOrder] = useState(0);
  const [statusFormError, setStatusFormError] = useState('');
  
  // Create task state variables
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newProjectId, setNewProjectId] = useState('');
  const [newStatusId, setNewStatusId] = useState(statuses[1]?.id || '');
  const [newPriority, setNewPriority] = useState<Task['priority']>('medium');
  const [newDueDate, setNewDueDate] = useState('');
  const [newStartDate, setNewStartDate] = useState('');
  const [newAssignees, setNewAssignees] = useState<string[]>([]);
  const [newBlocks, setNewBlocks] = useState<string[]>([]);

  // Selected task editing state
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiChecklist, setAiChecklist] = useState<Array<{ title: string; description: string; priority: string; done?: boolean }>>([]);
  const [aiChecklistTaskId, setAiChecklistTaskId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState('');

  // Custom checklist states
  const [manualItemTitle, setManualItemTitle] = useState('');
  const [manualItemPriority, setManualItemPriority] = useState<string>('medium');
  const [integrationFeedback, setIntegrationFeedback] = useState<string | null>(null);

  const handleToggleChecklistItem = (index: number) => {
    if (!selectedTask) return;
    const currentChecklist = selectedTask.checklist ? [...selectedTask.checklist] : [];
    if (currentChecklist[index]) {
      currentChecklist[index] = {
        ...currentChecklist[index],
        done: !currentChecklist[index].done
      };
    }
    const updatedTask = { ...selectedTask, checklist: currentChecklist };
    setSelectedTask(updatedTask);
    onUpdateTask(updatedTask);
  };

  const handleAddManualChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !manualItemTitle.trim()) return;
    const currentChecklist = selectedTask.checklist ? [...selectedTask.checklist] : [];
    const newItem = {
      title: manualItemTitle.trim(),
      description: 'Manually added instruction step',
      priority: manualItemPriority,
      done: false
    };
    const updatedChecklist = [...currentChecklist, newItem];
    const updatedTask = { ...selectedTask, checklist: updatedChecklist };
    setSelectedTask(updatedTask);
    onUpdateTask(updatedTask);
    
    setManualItemTitle('');
    setManualItemPriority('medium');
    
    setIntegrationFeedback('Successfully added checklist item!');
    setTimeout(() => setIntegrationFeedback(null), 3000);
  };

  const handleDeleteChecklistItem = (index: number) => {
    if (!selectedTask) return;
    const currentChecklist = selectedTask.checklist ? [...selectedTask.checklist] : [];
    currentChecklist.splice(index, 1);
    const updatedTask = { ...selectedTask, checklist: currentChecklist };
    setSelectedTask(updatedTask);
    onUpdateTask(updatedTask);
    
    setIntegrationFeedback('Removed checklist item.');
    setTimeout(() => setIntegrationFeedback(null), 3000);
  };

  const handleAddAllAiChecklistItems = () => {
    if (!selectedTask || aiChecklist.length === 0) return;
    const currentChecklist = selectedTask.checklist ? [...selectedTask.checklist] : [];
    
    const newItems = aiChecklist.map(item => ({
      title: item.title,
      description: item.description,
      priority: item.priority,
      done: false
    }));
    
    const updatedChecklist = [...currentChecklist, ...newItems];
    const updatedTask = { ...selectedTask, checklist: updatedChecklist };
    setSelectedTask(updatedTask);
    onUpdateTask(updatedTask);
    
    setIntegrationFeedback(`Integrated ${aiChecklist.length} suggested checklist items into the task!`);
    setTimeout(() => setIntegrationFeedback(null), 3000);
  };

  const handleAddSingleAiChecklistItem = (item: typeof aiChecklist[0]) => {
    if (!selectedTask) return;
    const currentChecklist = selectedTask.checklist ? [...selectedTask.checklist] : [];
    const newItem = {
      title: item.title,
      description: item.description,
      priority: item.priority,
      done: false
    };
    const updatedChecklist = [...currentChecklist, newItem];
    const updatedTask = { ...selectedTask, checklist: updatedChecklist };
    setSelectedTask(updatedTask);
    onUpdateTask(updatedTask);
    
    setIntegrationFeedback(`Added "${item.title}" to active checklist!`);
    setTimeout(() => setIntegrationFeedback(null), 3000);
  };

  // 1. Filter tasks
  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProject = projectFilter === 'all' || t.project_id === projectFilter;
    const matchesStatus = statusFilter === 'all' || t.status_id === statusFilter;
    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    return matchesSearch && matchesProject && matchesStatus && matchesPriority;
  });

  // 2. Trigger AI task checklist generation via Server Side API Router proxy
  const handleAutoGenerateChecklist = async (title: string, desc: string, projectId: string | null) => {
    setIsAiLoading(true);
    try {
      const proj = projects.find(p => p.id === projectId);
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate-checklist',
          payload: {
            taskTitle: title,
            taskDescription: desc,
            projectType: proj?.name || 'General Operations'
          }
        })
      });

      const data = await res.json();
      if (data.checklist) {
        setAiChecklist(data.checklist.map((c: any) => ({ ...c, done: false })));
        setAiChecklistTaskId(selectedTask?.id || null);
      }
    } catch (e) {
      console.error("AI operations error:", e);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask({
      title: newTitle,
      description: newDescription,
      project_id: newProjectId || null,
      status_id: newStatusId,
      priority: newPriority,
      start_date: newStartDate || undefined,
      due_date: newDueDate || undefined,
      assignee_ids: newAssignees,
      blocked_by_ids: newBlocks
    });

    // Reset fields
    setNewTitle('');
    setNewDescription('');
    setNewProjectId('');
    setNewStatusId(statuses[1]?.id || '');
    setNewPriority('medium');
    setNewDueDate('');
    setNewStartDate('');
    setNewAssignees([]);
    setNewBlocks([]);
    setIsCreateOpen(false);
  };

  const currentTaskComments = selectedTask 
    ? comments.filter(c => c.target_type === 'task' && c.target_id === selectedTask.id)
    : [];

  return (
    <div id="task-engine-container" className="space-y-6">
      {/* Module Title and Navigation Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 pb-4 gap-4">
        <div>
          <h2 className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-1 font-mono">FLOW SYSTEMS</h2>
          <h1 className="text-xl font-bold text-[#1A1A1A] tracking-tight">
            Workflows Task Engine
          </h1>
          <p className="text-xs text-gray-500">
            Unified interactive viewports linked to operational tracking frameworks.
          </p>
        </div>

        {/* View Switches */}
        <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200 gap-1 self-start shadow-3xs">
          <button
            onClick={() => setTaskView('kanban')}
            className={cn("px-2.5 py-1 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all", taskView === 'kanban' ? "bg-white text-indigo-700 shadow-sm" : "text-gray-600 hover:text-gray-900")}
          >
            <Clock className="h-3.5 w-3.5" /> Kanban
          </button>
          <button
            onClick={() => setTaskView('list')}
            className={cn("px-2.5 py-1 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all", taskView === 'list' ? "bg-white text-indigo-700 shadow-sm" : "text-gray-600 hover:text-gray-900")}
          >
            <List className="h-3.5 w-3.5" /> List
          </button>
          <button
            onClick={() => setTaskView('timeline')}
            className={cn("px-2.5 py-1 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all", taskView === 'timeline' ? "bg-white text-indigo-700 shadow-sm" : "text-gray-600 hover:text-gray-900")}
          >
            <Calendar className="h-3.5 w-3.5" /> Timeline
          </button>
          <button
            onClick={() => setTaskView('calendar')}
            className={cn("px-2.5 py-1 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all", taskView === 'calendar' ? "bg-white text-indigo-700 shadow-sm" : "text-gray-600 hover:text-gray-900")}
          >
            <CalendarDays className="h-3.5 w-3.5" /> Calendar
          </button>
          <button
            onClick={() => setTaskView('table')}
            className={cn("px-2.5 py-1 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all", taskView === 'table' ? "bg-white text-indigo-700 shadow-sm" : "text-gray-600 hover:text-gray-900")}
          >
            <TableIcon className="h-3.5 w-3.5" /> Table
          </button>
        </div>
      </div>

      {/* Query Filters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        {/* Search input */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            id="task-search-field"
            type="text"
            placeholder="Search tasks, descriptions, or standards..."
            className="pl-9 w-full bg-[#FAFAFA] border border-gray-200 text-xs py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Project filtering selector */}
        <div>
          <select
            id="filter-project"
            className="w-full bg-[#FAFAFA] border border-gray-200 text-gray-700 text-xs py-2 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer font-semibold"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
          >
            <option value="all">📁 All Projects</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>💼 {p.name}</option>
            ))}
          </select>
        </div>

        {/* Status filtering selector */}
        <div>
          <select
            id="filter-status"
            className="w-full bg-[#FAFAFA] border border-gray-200 text-gray-700 text-xs py-2 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer font-semibold"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">📈 All Statuses</option>
            {sortedStatuses.map(s => (
              <option key={s.id} value={s.id}>⚙️ {s.label}</option>
            ))}
          </select>
        </div>

        {/* Priority filtering selector */}
        <div className="flex gap-2">
          <select
            id="filter-priority"
            className="w-full bg-[#FAFAFA] border border-gray-200 text-gray-700 text-xs py-2 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer font-semibold"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="all">⚡ All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>

          {/* Custom status configurations settings trigger */}
          <button
            onClick={() => {
              setEditingStatusId(null);
              setIsCreatingStatus(false);
              setStatusFormName('');
              setStatusFormColor(STATUS_COLORS[0].value);
              setStatusFormOrder(statuses.length);
              setStatusFormError('');
              setIsStatusManagerOpen(true);
            }}
            className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 p-2 rounded-lg shrink-0 flex items-center justify-center shadow-3xs transition-all duration-200"
            title="Manage Status Setting Columns"
          >
            <Sliders className="h-4 w-4 text-indigo-600" />
          </button>

          {/* Core File creation trigger button */}
          <button
            onClick={() => setIsCreateOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg shrink-0 flex items-center justify-center shadow-xs transition-all"
            title="Create Task"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Render selected view */}
      {taskView === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {sortedStatuses.map((status) => {
            const statusTasks = filteredTasks.filter(t => t.status_id === status.id);
            return (
              <div 
                key={status.id} 
                className="bg-slate-50/70 rounded-xl p-3 border border-slate-100 min-w-[220px] max-h-[640px] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3 px-1">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <span className={cn("h-2.5 w-2.5 rounded-full border border-slate-350 shrink-0", 
                        status.color.includes('emerald') && 'bg-emerald-500',
                        status.color.includes('rose') && 'bg-rose-500',
                        status.color.includes('amber') && 'bg-amber-500',
                        status.color.includes('blue') && 'bg-blue-500',
                        status.color.includes('slate') && 'bg-slate-400',
                        status.color.includes('teal') && 'bg-teal-500',
                        status.color.includes('indigo') && 'bg-indigo-500',
                        status.color.includes('purple') && 'bg-purple-500',
                      )} />
                      {status.label}
                    </span>
                    <span className="text-[10px] bg-slate-200/60 text-slate-600 font-bold px-1.5 py-0.2 rounded-full">
                      {statusTasks.length}
                    </span>
                  </div>

                  <div className="space-y-2.5 overflow-y-auto max-h-[500px] pr-1">
                    {statusTasks.map(task => {
                      const proj = projects.find(p => p.id === task.project_id);
                      return (
                        <div
                          key={task.id}
                          onClick={() => {
                            setSelectedTask(task);
                            setAiChecklist([]); // Reset AI checklists
                          }}
                          className="bg-white p-3.5 rounded-lg border border-slate-200 hover:border-slate-300 shadow-2xs hover:shadow-xs cursor-pointer transition-all space-y-2 group"
                        >
                          <div className="flex items-start justify-between gap-1.5">
                            <h4 className="text-xs font-bold text-slate-800 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                              {task.title}
                            </h4>
                            {task.priority === 'urgent' && (
                              <span className="text-[8px] bg-rose-100 text-rose-800 font-extrabold px-1 rounded uppercase tracking-wide shrink-0">
                                Urgent
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed font-medium">
                            {task.description || 'No work description provided.'}
                          </p>

                          {task.blocked_by_ids && task.blocked_by_ids.length > 0 && (() => {
                            const activeBlockers = task.blocked_by_ids.filter(id => {
                              const bTask = tasks.find(t => t.id === id);
                              return bTask && !isTaskCompleted(bTask);
                            });
                            if (activeBlockers.length === 0) return null;
                            return (
                              <div className="flex items-center gap-1.5 p-1 px-2 bg-rose-50/75 border border-rose-100 rounded-md text-[10px] text-rose-700 font-bold max-w-full truncate">
                                <Lock className="h-3 w-3 text-rose-500 shrink-0 animate-pulse" />
                                <span className="truncate">Blocked by {activeBlockers.length} task{activeBlockers.length !== 1 ? 's' : ''}</span>
                              </div>
                            );
                          })()}

                          {/* Render metadata icons */}
                          <div className="flex items-center justify-between pt-1 border-t border-slate-50">
                            {proj ? (
                              <span className="text-[10px] font-semibold text-indigo-700 max-w-[120px] truncate bg-indigo-50 px-1 rounded">
                                {proj.name}
                              </span>
                            ) : (
                              <span className="text-[9px] text-slate-400 bg-slate-50 px-1.5 py-0.2 rounded font-mono">
                                Internal
                              </span>
                            )}

                            {/* Assignee circles */}
                            <div className="flex -space-x-1 overflow-hidden">
                              {task.assignee_ids.slice(0, 3).map(id => {
                                const mbr = members.find(m => m.id === id);
                                if (!mbr) return null;
                                return (
                                  <img 
                                    key={id} 
                                    src={mbr.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'} 
                                    className="h-4.5 w-4.5 rounded-full border border-white object-cover" 
                                    title={mbr.name}
                                  />
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setNewStatusId(status.id);
                    setIsCreateOpen(true);
                  }}
                  className="mt-3 w-full border border-dashed border-slate-200 hover:bg-slate-100/50 py-1.5 rounded-lg text-xs font-semibold text-slate-500 flex items-center justify-center gap-1 transition-colors"
                >
                  <Plus className="h-3 w-3" /> File Task
                </button>
              </div>
            );
          })}
        </div>
      )}

      {taskView === 'list' && (
        <div className="bg-white border border-slate-150 rounded-xl overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-50 border-b border-slate-100 grid grid-cols-12 text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span className="col-span-6 md:col-span-5">Task Details</span>
            <span className="col-span-3 md:col-span-2">Project Scope</span>
            <span className="col-span-3 md:col-span-2">Task status</span>
            <span className="hidden md:block col-span-2">Priority</span>
            <span className="hidden md:block col-span-1 text-right">Action</span>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredTasks.length === 0 ? (
              <div className="p-12 text-xs text-slate-400 text-center">
                No matching tasks found. Adjust filters or search items.
              </div>
            ) : (
              filteredTasks.map(task => {
                const proj = projects.find(p => p.id === task.project_id);
                return (
                  <div 
                    key={task.id} 
                    className="p-4 hover:bg-slate-50/50 grid grid-cols-12 items-center gap-3 transition-colors cursor-pointer"
                    onClick={() => {
                      setSelectedTask(task);
                      setAiChecklist([]);
                    }}
                  >
                    <div className="col-span-6 md:col-span-5 pr-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-xs font-bold text-slate-800 line-clamp-1">{task.title}</p>
                        {task.blocked_by_ids && task.blocked_by_ids.length > 0 && (() => {
                          const activeBlockers = task.blocked_by_ids.filter(id => {
                            const bTask = tasks.find(t => t.id === id);
                            return bTask && !isTaskCompleted(bTask);
                          });
                          if (activeBlockers.length === 0) return null;
                          return (
                            <span className="inline-flex items-center gap-1 text-[8px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded-sm" title={`Blocked by ${activeBlockers.length} active tasks`}>
                              <Lock className="h-2.5 w-2.5 text-rose-500 animate-pulse" />
                              Blocked ({activeBlockers.length})
                            </span>
                          );
                        })()}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{task.description}</p>
                    </div>

                    <div className="col-span-3 md:col-span-2 truncate">
                      <span className="text-xs font-semibold text-indigo-700 bg-indigo-50/60 px-2 py-0.5 rounded">
                        {proj ? proj.name : 'Internal'}
                      </span>
                    </div>

                    <div className="col-span-3 md:col-span-2">
                      <span className={cn("text-[10px] px-2 py-0.5 border rounded uppercase font-bold", getStatusColor(task.status_id, statuses))}>
                        {statuses.find(s => s.id === task.status_id)?.label}
                      </span>
                    </div>

                    <div className="hidden md:block col-span-2">
                      <span className={cn("text-[10px] font-bold capitalize", 
                        task.priority === 'urgent' && 'text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100',
                        task.priority === 'high' && 'text-amber-600',
                        task.priority === 'medium' && 'text-slate-600',
                        task.priority === 'low' && 'text-slate-400',
                      )}>
                        {task.priority}
                      </span>
                    </div>

                    <div className="hidden md:block col-span-1 text-right">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteTask(task.id);
                        }}
                        className="text-slate-400 hover:text-red-600 p-1"
                        title="Delete task"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {taskView === 'timeline' && (
        <div className="bg-white border border-slate-150 rounded-xl p-5 overflow-x-auto shadow-xs">
          <div className="min-w-[620px] space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Workspace Roadmaps Mapping</span>
              <div className="flex items-center gap-4 text-[10px] text-slate-400 font-semibold uppercase">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-slate-400" /> Planned</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-indigo-500" /> In Motion</span>
              </div>
            </div>

            <div className="space-y-3.5 pt-2">
              {filteredTasks.map(task => {
                const start = task.start_date || '2026-05-01';
                const due = task.due_date || '2026-05-30';
                
                // Construct a visual alignment progress bar indicating task timelines
                const startDay = new Date(start).getDate();
                const dueDay = new Date(due).getDate();
                const spanPercent = Math.max(Math.min(((dueDay - startDay + 1) / 30) * 100, 100), 10);
                const offsetPercent = Math.max(Math.min((startDay / 30) * 100, 80), 0);

                return (
                  <div key={task.id} className="grid grid-cols-12 items-center gap-4 group">
                    <div className="col-span-3 truncate">
                      <span className="text-xs font-bold text-slate-800 line-clamp-1">{task.title}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {start} &rarr; {due}
                      </span>
                    </div>

                    <div className="col-span-9 bg-slate-100 h-6 rounded-lg relative overflow-hidden flex items-center px-2">
                      <div 
                        className={cn(
                          "absolute h-full top-0 rounded-lg flex items-center justify-between px-2 text-[9px] font-bold text-white shadow-xs transition-colors",
                          task.status_id === statuses.find(s => s.name === 'completed')?.id 
                            ? 'bg-emerald-600 hover:bg-emerald-700' 
                            : 'bg-indigo-600 hover:bg-indigo-700'
                        )}
                        style={{
                          left: `${offsetPercent}%`,
                          width: `${spanPercent}%`
                        }}
                      >
                        <span className="truncate">{task.title}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {taskView === 'calendar' && (
        <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-xs">
          <div className="grid grid-cols-7 gap-2 pb-2 text-center text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          <div className="grid grid-cols-7 gap-2 pt-2 h-[400px]">
            {/* Display simple mock calendar grid layout corresponding to May 2026 */}
            {Array.from({ length: 31 }).map((_, idx) => {
              const day = idx + 1;
              const dateStr = `2026-05-${day < 10 ? '0' + day : day}`;
              const dayTasks = filteredTasks.filter(t => t.due_date === dateStr);

              return (
                <div 
                  key={idx} 
                  className="bg-slate-50/50 hover:bg-slate-50 rounded-lg p-1.5 border border-slate-100/60 overflow-y-auto flex flex-col justify-between"
                >
                  <span className="text-[10px] font-bold text-slate-400 block">
                    {day}
                  </span>

                  <div className="space-y-1 my-1 flex-1">
                    {dayTasks.map(t => (
                      <div 
                        key={t.id} 
                        onClick={() => {
                          setSelectedTask(t);
                          setAiChecklist([]);
                        }}
                        className="text-[9px] bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold rounded p-1 truncate cursor-pointer hover:bg-indigo-100"
                        title={t.title}
                      >
                        {t.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {taskView === 'table' && (
        <div className="bg-white border border-slate-150 rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3">Ref ID</th>
                  <th className="p-3">Title</th>
                  <th className="p-3">Due Deadline</th>
                  <th className="p-3">Priority Scale</th>
                  <th className="p-3">Current Area</th>
                  <th className="p-3 shrink-0">Blocked Info</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTasks.map(task => (
                  <tr 
                    key={task.id} 
                    className="hover:bg-slate-50/50 cursor-pointer"
                    onClick={() => {
                      setSelectedTask(task);
                      setAiChecklist([]);
                    }}
                  >
                    <td className="p-3 font-mono font-semibold text-slate-400 truncate w-20">
                      #{task.id}
                    </td>
                    <td className="p-3 font-medium text-slate-800">
                      {task.title}
                    </td>
                    <td className="p-3 font-mono text-slate-500">
                      {task.due_date || 'N/A'}
                    </td>
                    <td className="p-3">
                      <span className="capitalize font-semibold text-slate-700">
                        {task.priority}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={cn("text-[9px] px-1.5 py-0.5 border rounded uppercase font-bold", getStatusColor(task.status_id, statuses))}>
                        {statuses.find(s => s.id === task.status_id)?.label}
                      </span>
                    </td>
                    <td className="p-3">
                      {task.blocked_by_ids.length > 0 ? (
                        <span className="text-[10px] text-red-700 bg-red-50 border border-red-100 rounded px-1.5 font-bold uppercase whitespace-nowrap">
                          Blocks Active
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE TASK DIALOG */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-slate-150 shadow-lg max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm">File Operational Task</h3>
              <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Task Title *</label>
                <input
                  id="new-task-title"
                  type="text"
                  placeholder="e.g. Environmental Soil Verification"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Operational Description</label>
                <textarea
                  id="new-task-desc"
                  placeholder="Acquire and compile physical metrics or regional logs..."
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Linked Project (CRM)</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-2 px-2 rounded-lg"
                    value={newProjectId}
                    onChange={(e) => setNewProjectId(e.target.value)}
                  >
                    <option value="">No Project (Internal)</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Default status</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-2 px-2 rounded-lg"
                    value={newStatusId}
                    onChange={(e) => setNewStatusId(e.target.value)}
                  >
                    {sortedStatuses.map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Priority Selection</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-2 px-2 rounded-lg"
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Due Deadline</label>
                  <input
                    type="date"
                    className="w-full bg-slate-50 border border-slate-200 text-xs py-1.5 px-3 rounded-lg"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Blocked By (Task Dependencies)</label>
                {tasks.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic font-semibold">No other tasks in this workspace to select as dependency.</p>
                ) : (
                  <div className="border border-slate-200/80 rounded-lg p-2.5 max-h-[110px] overflow-y-auto space-y-1.5 bg-slate-50/50">
                    {tasks.map(t => (
                      <label key={t.id} className="flex items-start gap-2 hover:bg-white p-1.5 rounded-md text-xs cursor-pointer text-slate-700 transition-colors border border-transparent hover:border-slate-100">
                        <input
                          type="checkbox"
                          checked={newBlocks.includes(t.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewBlocks([...newBlocks, t.id]);
                            } else {
                              setNewBlocks(newBlocks.filter(id => id !== t.id));
                            }
                          }}
                          className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold truncate text-slate-705">{t.title}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            Status: <span className="uppercase font-bold font-sans text-[8px] border px-1 rounded bg-slate-100">{statuses.find(s => s.id === t.status_id)?.label || 'N/A'}</span>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-150 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg"
                >
                  File Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TASK PROFILE EXPANDED DIALOG & COMMENT CENTRE */}
      {selectedTask && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-slate-150 shadow-lg max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-slate-400 font-mono uppercase">
                Task Profile Details #{selectedTask.id}
              </span>
              <button onClick={() => setSelectedTask(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-bold text-slate-800">{selectedTask.title}</h2>
              <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                {selectedTask.description || 'No work description written for this execution task.'}
              </p>
            </div>

            {/* 1. INTERACTIVE ACTIVE TASK CHECKLIST CONFIGURATION */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-indigo-600 font-bold" />
                  Active Task Checklist
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-white border border-slate-100 px-2 py-0.5 rounded-full">
                  {selectedTask.checklist ? selectedTask.checklist.filter(c => c.done).length : 0} / {selectedTask.checklist ? selectedTask.checklist.length : 0} Done
                </span>
              </div>

              {/* Checklist Items list */}
              <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                {!selectedTask.checklist || selectedTask.checklist.length === 0 ? (
                  <p className="text-xs text-slate-400 font-medium italic text-center py-4">
                    No active checklist items configured. Use the AI Assistant or form below to populate steps.
                  </p>
                ) : (
                  selectedTask.checklist.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-100 transition-all gap-2 group">
                      <div className="flex items-start gap-2.5 flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={!!item.done}
                          onChange={() => handleToggleChecklistItem(idx)}
                          className="mt-0.5 h-3.5 w-3.5 text-indigo-600 focus:ring-indigo-500 rounded border-slate-300 pointer-events-auto"
                        />
                        <div className="min-w-0">
                          <span className={cn(
                            "font-semibold text-slate-700 block text-xs truncate",
                            item.done && "line-through text-slate-400"
                          )}>
                            {item.title}
                          </span>
                          {item.description && (
                            <span className={cn(
                              "text-[10px] text-slate-500 block truncate",
                              item.done && "line-through text-slate-350"
                            )}>
                              {item.description}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={cn(
                          "text-[8px] font-bold uppercase rounded px-1.5 py-0.5",
                          item.priority === 'high' || item.priority === 'urgent' 
                            ? "bg-rose-50 text-rose-700 border border-rose-100" 
                            : item.priority === 'medium'
                            ? "bg-amber-50 text-amber-700 border border-amber-100" 
                            : "bg-slate-100 text-slate-600"
                        )}>
                          {item.priority}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteChecklistItem(idx)}
                          className="p-1 text-slate-300 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Remove item"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add Custom Item Inline form */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  placeholder="Create custom checklist step..."
                  value={manualItemTitle}
                  onChange={(e) => setManualItemTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
                      handleAddManualChecklistItem(fakeEvent);
                    }
                  }}
                  className="flex-1 bg-white border border-slate-200 text-xs py-1 px-2.5 rounded-lg text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 placeholder-slate-400"
                />
                <select
                  value={manualItemPriority}
                  onChange={(e) => setManualItemPriority(e.target.value)}
                  className="bg-white border border-slate-200 text-[10px] py-1 px-1.5 rounded-lg text-slate-600 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 font-medium"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
                <button
                  type="button"
                  onClick={(e) => handleAddManualChecklistItem(e)}
                  disabled={!manualItemTitle.trim()}
                  className="p-1 px-2.5 bg-slate-800 text-white rounded-lg hover:bg-slate-950 font-bold text-xs disabled:opacity-40"
                  title="Add checklist item"
                >
                  Add
                </button>
              </div>
            </div>

            {/* 2. DEDICATED AI CHECKLIST SUGGESTIONS GENERATOR PANEL */}
            <div className="bg-emerald-50/50 rounded-xl p-4 border border-emerald-100/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5 text-emerald-600" />
                  LuTrack AI Operations Assistant
                </span>
                <button
                  type="button"
                  onClick={() => handleAutoGenerateChecklist(selectedTask.title, selectedTask.description, selectedTask.project_id)}
                  disabled={isAiLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-[10px] px-2.5 py-1 rounded inline-flex items-center gap-1.5 shadow-xs hover:shadow-md transition-all cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  {isAiLoading ? 'Analyzing Structural Context...' : 'Generate AI Checklist Steps'}
                </button>
              </div>

              {integrationFeedback && (
                <div className="bg-indigo-50 border border-indigo-150 text-indigo-805 rounded-lg p-2 text-center text-[11px] font-bold animate-pulse">
                  ✨ {integrationFeedback}
                </div>
              )}

              {aiChecklist.length > 0 && aiChecklistTaskId === selectedTask?.id && (
                <div className="space-y-2 border-t border-emerald-100/50 pt-2.5">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-emerald-900 text-xs">Suggested Workflow Suggestions & Checklists:</p>
                    <button
                      type="button"
                      onClick={handleAddAllAiChecklistItems}
                      className="text-[10px] font-bold text-emerald-700 hover:text-emerald-950 flex items-center gap-1 hover:underline transition-all"
                    >
                      ⚡ Integrate All Suggested Steps
                    </button>
                  </div>
                  
                  <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1 bg-white/65 p-2 rounded-lg border border-emerald-50">
                    {aiChecklist.map((item, idx) => (
                      <div key={idx} className="flex items-start justify-between gap-3 p-2 hover:bg-emerald-50/40 rounded border border-transparent hover:border-emerald-100/50 transition-all">
                        <div className="space-y-0.5 flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-slate-800 block text-xs truncate">{item.title}</span>
                            <span className={cn(
                              "text-[7px] font-bold uppercase rounded px-1",
                              item.priority === 'high' || item.priority === 'urgent'
                                ? "bg-rose-100 text-rose-800"
                                : item.priority === 'medium'
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-700"
                            )}>
                              {item.priority}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 block break-words leading-relaxed">{item.description}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddSingleAiChecklistItem(item)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] p-1 px-2 rounded-md transition-all shrink-0 cursor-pointer flex items-center gap-0.5"
                          title="Integrate into Checklist"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 3. TASK DEPENDENCIES (BLOCKED BY) */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 space-y-3">
              <div className="flex items-center justify-between border-b border-gray-150 pb-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                  <Link2 className="h-4 w-4 text-rose-500 font-bold" />
                  Task Dependencies (Blocked By)
                </span>
                {(() => {
                  const activeBlockers = (selectedTask.blocked_by_ids || []).filter(id => {
                    const blTask = tasks.find(t => t.id === id);
                    return blTask && !isTaskCompleted(blTask);
                  });
                  return activeBlockers.length > 0 ? (
                    <span className="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full">
                      {activeBlockers.length} Active Blocker{activeBlockers.length !== 1 ? 's' : ''}
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                      All Clear
                    </span>
                  );
                })()}
              </div>

              {/* Dependencies List */}
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                {selectedTask.blocked_by_ids && selectedTask.blocked_by_ids.length > 0 ? (
                  <div className="space-y-1">
                    {selectedTask.blocked_by_ids.map(id => {
                      const bTask = tasks.find(t => t.id === id);
                      if (!bTask) return null;
                      const completed = isTaskCompleted(bTask);
                      return (
                        <div key={id} className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-150 gap-2">
                          <div className="min-w-0 flex-1">
                            <span className={cn("font-semibold text-xs block truncate", completed ? "text-slate-400 line-through" : "text-slate-705")}>
                              {bTask.title}
                            </span>
                            <span className="text-[10px] text-slate-500 flex items-center gap-1.5 font-medium mt-0.5">
                              Status: 
                              <span className={cn(
                                "text-[8px] font-bold px-1.5 py-0.5 border rounded uppercase",
                                getStatusColor(bTask.status_id, statuses)
                              )}>
                                {statuses.find(s => s.id === bTask.status_id)?.label}
                              </span>
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const updatedBlockIds = (selectedTask.blocked_by_ids || []).filter(item => item !== id);
                              const updatedTask = { ...selectedTask, blocked_by_ids: updatedBlockIds };
                              setSelectedTask(updatedTask);
                              onUpdateTask(updatedTask);
                            }}
                            className="text-[10px] font-bold text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-105 px-2 py-1 rounded shrink-0 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 text-center py-2 italic font-medium">No dependencies set for this task. Set up task dependencies below to prevent starting too early.</p>
                )}
              </div>

              {/* Add Dependency Select Dropdown */}
              {(() => {
                const availableTasks = tasks.filter(t => 
                  t.id !== selectedTask.id && 
                  !(selectedTask.blocked_by_ids || []).includes(t.id)
                );
                if (availableTasks.length === 0) return null;
                return (
                  <div className="pt-2 border-t border-slate-150 flex items-center gap-2">
                    <select
                      id="add-dependency-select"
                      className="flex-1 bg-white border border-slate-200 text-xs py-1.5 px-2.5 rounded-lg text-slate-700 font-medium focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                      defaultValue=""
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) return;
                        const updatedBlockIds = [...(selectedTask.blocked_by_ids || []), val];
                        const updatedTask = { ...selectedTask, blocked_by_ids: updatedBlockIds };
                        setSelectedTask(updatedTask);
                        onUpdateTask(updatedTask);
                        e.target.value = ""; // Reset dropdown
                      }}
                    >
                      <option value="">+ Choose a task to block this task...</option>
                      {availableTasks.map(t => (
                        <option key={t.id} value={t.id}>
                          {t.title} ({statuses.find(s => s.id === t.status_id)?.label || 'No Status'})
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })()}
            </div>

            {/* Quick status and priority dropdown switcher inside detail view */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">UPDATE STATUS</label>
                <select
                  value={selectedTask.status_id}
                  onChange={(e) => {
                    onUpdateTask({ ...selectedTask, status_id: e.target.value });
                    setSelectedTask({ ...selectedTask, status_id: e.target.value });
                  }}
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-1.5 px-2 rounded-md font-medium text-slate-700"
                >
                  {sortedStatuses.map(s => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">SET PRIORITY</label>
                <select
                  value={selectedTask.priority}
                  onChange={(e) => {
                    const newPri = e.target.value as any;
                    onUpdateTask({ ...selectedTask, priority: newPri });
                    setSelectedTask({ ...selectedTask, priority: newPri });
                  }}
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-1.5 px-2 rounded-md font-medium text-slate-700"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">DUE DEADLINE</label>
                <input
                  type="date"
                  value={selectedTask.due_date || ''}
                  onChange={(e) => {
                    onUpdateTask({ ...selectedTask, due_date: e.target.value });
                    setSelectedTask({ ...selectedTask, due_date: e.target.value });
                  }}
                  className="w-full bg-slate-50 border border-slate-200 text-xs py-1 px-2 rounded-md text-slate-700"
                />
              </div>
            </div>

            {/* Comment Section implementation */}
            <div className="border-t border-slate-100 pt-4">
              <GenericComments
                workspaceId={selectedTask.workspace_id}
                targetType="task"
                targetId={selectedTask.id}
                currentMemberId={currentMember.id}
                currentMemberName={currentMember.name}
                currentMemberAvatar={currentMember.avatar_url}
              />
            </div>

            <div className="flex justify-between border-t border-slate-150 pt-4">
              <button
                type="button"
                onClick={() => {
                  onDeleteTask(selectedTask.id);
                  setSelectedTask(null);
                }}
                className="text-rose-600 hover:text-rose-800 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete from Registry
              </button>

              <button
                type="button"
                onClick={() => {
                  onUpdateTask(selectedTask);
                  setSelectedTask(null);
                }}
                className="px-5 py-1.5 bg-slate-800 text-white hover:bg-slate-900 rounded-lg text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. customizable task statuses settings manager */}
      {isStatusManagerOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-gray-950/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-150 p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150 text-slate-705">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Sliders className="h-5 w-5 text-indigo-600" />
                <h3 className="font-bold text-slate-800 text-xs leading-none uppercase tracking-wider font-sans">
                  Workspace Status Configuration
                </h3>
              </div>
              <button 
                onClick={() => {
                  setIsStatusManagerOpen(false);
                  setIsCreatingStatus(false);
                  setEditingStatusId(null);
                }} 
                className="text-gray-400 hover:text-gray-650"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {statusFormError && (
              <div className="bg-rose-50 border border-rose-100 rounded-lg p-2.5 text-xs text-rose-700 font-semibold mb-2">
                {statusFormError}
              </div>
            )}

            <div className="space-y-4">
              {/* List existing custom status options */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">CONFIGURED STATUS OPTIONS</label>
                <div className="border border-slate-100 rounded-xl divide-y divide-slate-100 max-h-[180px] overflow-y-auto bg-slate-50/20">
                  {sortedStatuses.map((status, index) => {
                    const isDragged = draggedStatusIndex === index;
                    const isDragOver = dragOverStatusIndex === index;
                    return (
                      <div 
                        key={status.id} 
                        draggable
                        onDragStart={(e) => {
                          setDraggedStatusIndex(index);
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', index.toString());
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (dragOverStatusIndex !== index) {
                            setDragOverStatusIndex(index);
                          }
                        }}
                        onDragLeave={() => {
                          if (dragOverStatusIndex === index) {
                            setDragOverStatusIndex(null);
                          }
                        }}
                        onDragEnd={() => {
                          setDraggedStatusIndex(null);
                          setDragOverStatusIndex(null);
                        }}
                        onDrop={async (e) => {
                          e.preventDefault();
                          const originalIdx = draggedStatusIndex;
                          setDraggedStatusIndex(null);
                          setDragOverStatusIndex(null);
                          
                          if (originalIdx === null || originalIdx === index) return;
                          
                          // Rearrange sortedStatuses
                          const updatedList = [...sortedStatuses];
                          const [reorderedItem] = updatedList.splice(originalIdx, 1);
                          updatedList.splice(index, 0, reorderedItem);
                          
                          // Assign sequential orders
                          const finalWithOrders = updatedList.map((st, i) => ({
                            ...st,
                            order: i
                          }));
                          
                          // Save back to parent state + DB
                          const res = await onReorderStatuses(finalWithOrders);
                          if (!res.success) {
                            setStatusFormError(res.error || 'Failed to persist new status order');
                          }
                        }}
                        className={cn(
                          "p-3 flex items-center justify-between hover:bg-slate-50 transition-all gap-4 cursor-grab active:cursor-grabbing group select-none",
                          isDragged && "opacity-40 bg-indigo-50 border-2 border-dashed border-indigo-200",
                          isDragOver && "border-t-4 border-indigo-600 bg-indigo-50/70"
                        )}
                        id={`status-drag-item-${status.id}`}
                      >
                        <div className="flex items-center gap-3 overflow-hidden flex-1">
                          <GripVertical className="h-3.5 w-3.5 text-slate-350 hover:text-slate-500 shrink-0 cursor-grab" />
                          <span className={cn("text-[10px] px-2 py-0.5 border rounded uppercase font-bold shrink-0", status.color)}>
                            {status.label}
                          </span>
                          <span className="text-[10px] text-gray-405 font-mono">
                            Order Index: {status.order}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => {
                              setEditingStatusId(status.id);
                              setStatusFormName(status.label);
                              setStatusFormColor(status.color);
                              setStatusFormOrder(status.order);
                              setStatusFormError('');
                              setIsCreatingStatus(false);
                            }}
                            className="text-indigo-650 hover:text-indigo-800 text-xs font-bold font-sans"
                          >
                            Modify
                          </button>
                          
                          <button
                            onClick={async () => {
                              const res = await onDeleteStatus(status.id);
                              if (!res.success) {
                                setStatusFormError(res.error || 'Check status constraints');
                              } else {
                                setStatusFormError('');
                              }
                            }}
                            className="text-rose-600 hover:text-rose-800 shrink-0 p-1"
                            title="Delete status option"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Edit Status Row if editingStatusId is set */}
              {editingStatusId && (
                <div className="bg-indigo-55 border border-indigo-100 hover:border-indigo-200 p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-indigo-700 font-mono uppercase">Modify Status #{editingStatusId.slice(-4)}</span>
                    <button 
                      onClick={() => setEditingStatusId(null)} 
                      className="text-xs text-slate-400 font-semibold hover:text-slate-605"
                    >
                      Cancel
                    </button>
                  </div>
                  
                  <div className="space-y-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-1">Status Label Name</label>
                      <input
                        type="text"
                        placeholder="In QA Review, Design Approved, Client Approved..."
                        value={statusFormName}
                        onChange={(e) => setStatusFormName(e.target.value)}
                        className="w-full bg-white border border-slate-200 text-xs py-1.5 px-2.5 rounded-md focus:outline-none"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-1">Index Order Number</label>
                        <input
                          type="number"
                          value={statusFormOrder}
                          onChange={(e) => setStatusFormOrder(parseInt(e.target.value) || 0)}
                          className="w-full bg-white border border-slate-200 text-xs py-1.5 px-2.5 rounded-md focus:outline-none"
                        />
                      </div>
                      
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-1">Task Theme Color</label>
                        <select
                          value={statusFormColor}
                          onChange={(e) => setStatusFormColor(e.target.value)}
                          className="w-full bg-white border border-slate-200 text-xs py-1.5 px-2 rounded-md font-medium text-slate-705"
                        >
                          {STATUS_COLORS.map(col => (
                            <option key={col.value} value={col.value}>{col.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button
                      onClick={async () => {
                        if (!statusFormName.trim()) {
                          setStatusFormError('Input status label name');
                          return;
                        }
                        const res = await onUpdateStatus(editingStatusId, statusFormName.trim(), statusFormColor, statusFormOrder);
                        if (res.success) {
                          setEditingStatusId(null);
                          setStatusFormError('');
                        } else {
                          setStatusFormError(res.error || 'Fail updates');
                        }
                      }}
                      className="w-full py-1.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold leading-normal text-center shadow-3xs transition duration-200"
                    >
                      Save Modifications
                    </button>
                  </div>
                </div>
              )}

              {/* Create new custom status if isCreatingStatus is true */}
              {!editingStatusId && isCreatingStatus ? (
                <div className="bg-emerald-55 border border-emerald-100 hover:border-emerald-205 p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-emerald-805 font-mono uppercase">Setup Custom status</span>
                    <button 
                      onClick={() => setIsCreatingStatus(false)} 
                      className="text-xs text-slate-400 font-semibold hover:text-slate-605"
                    >
                      Cancel
                    </button>
                  </div>
                  
                  <div className="space-y-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-1">Status Name</label>
                      <input
                        type="text"
                        placeholder="In QA Review, Design Phase, Complete Testing..."
                        value={statusFormName}
                        onChange={(e) => setStatusFormName(e.target.value)}
                        className="w-full bg-white border border-slate-200 text-xs py-1.5 px-2.5 rounded-md focus:outline-none"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-1">Index Order</label>
                        <input
                          type="number"
                          value={statusFormOrder}
                          onChange={(e) => setStatusFormOrder(parseInt(e.target.value) || 0)}
                          className="w-full bg-white border border-slate-200 text-xs py-1.5 px-2.5 rounded-md focus:outline-none"
                        />
                      </div>
                      
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-1">Task Card Color Theme</label>
                        <select
                          value={statusFormColor}
                          onChange={(e) => setStatusFormColor(e.target.value)}
                          className="w-full bg-white border border-slate-200 text-xs py-1.5 px-2 rounded-md font-medium text-slate-705"
                        >
                          {STATUS_COLORS.map(col => (
                            <option key={col.value} value={col.value}>{col.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button
                      onClick={async () => {
                        if (!statusFormName.trim()) {
                          setStatusFormError('Input status name');
                          return;
                        }
                        const res = await onAddStatus(statusFormName.trim(), statusFormColor, statusFormOrder);
                        if (res.success) {
                          setIsCreatingStatus(false);
                          setStatusFormName('');
                          setStatusFormError('');
                        } else {
                          setStatusFormError(res.error || 'Fail creation');
                        }
                      }}
                      className="w-full py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold leading-normal text-center shadow-3xs transition duration-200"
                    >
                      Provision Custom Status
                    </button>
                  </div>
                </div>
              ) : (
                !editingStatusId && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingStatus(true);
                      setStatusFormName('');
                      setStatusFormColor(STATUS_COLORS[0].value);
                      setStatusFormOrder(statuses.length);
                      setStatusFormError('');
                    }}
                    className="w-full py-2 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100/60 font-bold text-xs text-indigo-750 hover:text-indigo-800 text-center rounded-xl flex items-center justify-center gap-1.5 transition duration-150 shadow-3xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Create Custom Workspace Status
                  </button>
                )
              )}

            </div>

            <div className="flex justify-end pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  setIsStatusManagerOpen(false);
                  setIsCreatingStatus(false);
                  setEditingStatusId(null);
                }}
                className="px-5 py-1.5 bg-slate-800 text-white hover:bg-slate-900 rounded-lg text-xs font-bold shrink-0 transition"
              >
                Close Settings
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
