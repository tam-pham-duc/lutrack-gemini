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
  Notification 
} from './types';

// Helper to generate UUIDs
export const generateId = () => Math.random().toString(36).substring(2, 11);

// Prefilled Enterprise Data Templates if localStorage is empty
const defaultWorkspaces: Workspace[] = [
  {
    id: 'ws-apex',
    name: 'Apex Design & Build',
    description: 'Premier regional design-build contractor managing high-end commercial outfitting and green retrofits.',
    created_at: new Date('2026-01-10T08:00:00Z').toISOString(),
    updated_at: new Date('2026-01-10T08:00:00Z').toISOString(),
    created_by: 'mem-dang'
  },
  {
    id: 'ws-synergy',
    name: 'Synergy Hospitality Group',
    description: 'Operations workspace for hotel facilities, guest service expansions, and maintenance schedules.',
    created_at: new Date('2026-03-01T09:00:00Z').toISOString(),
    updated_at: new Date('2026-03-01T09:00:00Z').toISOString(),
    created_by: 'mem-dang'
  }
];

const defaultMembers: WorkspaceMember[] = [
  {
    id: 'mem-dang',
    workspace_id: 'ws-apex',
    user_id: 'user-dang',
    name: 'Dang Kiem',
    email: 'dangkiem9466@gmail.com',
    role: 'owner',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80'
  },
  {
    id: 'mem-elena',
    workspace_id: 'ws-apex',
    user_id: 'user-elena',
    name: 'Elena Vance',
    email: 'elena.vance@apexbuild.com',
    role: 'admin',
    avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80'
  },
  {
    id: 'mem-marcus',
    workspace_id: 'ws-apex',
    user_id: 'user-marcus',
    name: 'Marcus Brody',
    email: 'm.brody@apexbuild.com',
    role: 'manager',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80'
  },
  {
    id: 'mem-sarah',
    workspace_id: 'ws-apex',
    user_id: 'user-sarah',
    name: 'Sarah Jenkins',
    email: 's.jenkins@apexbuild.com',
    role: 'member',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80'
  },
  // Members for workspace 2
  {
    id: 'mem-sym1',
    workspace_id: 'ws-synergy',
    user_id: 'user-dang',
    name: 'Dang Kiem',
    email: 'dangkiem9466@gmail.com',
    role: 'owner',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80'
  },
  {
    id: 'mem-sym2',
    workspace_id: 'ws-synergy',
    user_id: 'user-lucas',
    name: 'Lucas Dupont',
    email: 'lucas@synergygroup.com',
    role: 'manager',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80'
  }
];

const defaultStatuses: TaskStatus[] = [
  { id: 'st-backlog', workspace_id: 'ws-apex', name: 'backlog', label: 'Backlog', color: 'bg-slate-100 border-slate-200 text-slate-700', order: 0 },
  { id: 'st-todo', workspace_id: 'ws-apex', name: 'todo', label: 'To Do', color: 'bg-blue-100 border-blue-200 text-blue-800', order: 1 },
  { id: 'st-in_progress', workspace_id: 'ws-apex', name: 'in_progress', label: 'In Progress', color: 'bg-amber-100 border-amber-200 text-amber-800', order: 2 },
  { id: 'st-blocked', workspace_id: 'ws-apex', name: 'blocked', label: 'Blocked', color: 'bg-rose-100 border-rose-200 text-rose-800', order: 3 },
  { id: 'st-completed', workspace_id: 'ws-apex', name: 'completed', label: 'Completed', color: 'bg-emerald-100 border-emerald-200 text-emerald-800', order: 4 },
  
  // Workspace synergy has identical statuses (relational layout scoped via workspace_id)
  { id: 'st-sy-backlog', workspace_id: 'ws-synergy', name: 'backlog', label: 'Backlog', color: 'bg-slate-100 border-slate-200 text-slate-700', order: 0 },
  { id: 'st-sy-todo', workspace_id: 'ws-synergy', name: 'todo', label: 'To Do', color: 'bg-blue-100 border-blue-200 text-blue-800', order: 1 },
  { id: 'st-sy-in_progress', workspace_id: 'ws-synergy', name: 'in_progress', label: 'In Progress', color: 'bg-amber-100 border-amber-200 text-amber-800', order: 2 },
  { id: 'st-sy-blocked', workspace_id: 'ws-synergy', name: 'blocked', label: 'Blocked', color: 'bg-rose-100 border-rose-200 text-rose-800', order: 3 },
  { id: 'st-sy-completed', workspace_id: 'ws-synergy', name: 'completed', label: 'Completed', color: 'bg-emerald-100 border-emerald-200 text-emerald-800', order: 4 },
];

const defaultClients: Client[] = [
  {
    id: 'cl-1',
    workspace_id: 'ws-apex',
    name: 'Oliver Vance',
    companyName: 'Oakridge Developments',
    email: 'vance@oakridgellc.com',
    phone: '+1 (415) 555-0120',
    status: 'active',
    created_at: new Date('2026-01-15T09:00:00Z').toISOString(),
    updated_at: new Date('2026-01-15T09:00:00Z').toISOString(),
    created_by: 'mem-dang'
  },
  {
    id: 'cl-2',
    workspace_id: 'ws-apex',
    name: 'Dr. Rebecca Chen',
    companyName: 'Riverfront Medical Center',
    email: 'r.chen@riverfronthealth.org',
    phone: '+1 (415) 555-0199',
    status: 'active',
    created_at: new Date('2026-02-18T10:00:00Z').toISOString(),
    updated_at: new Date('2026-02-18T10:00:00Z').toISOString(),
    created_by: 'mem-dang'
  },
  {
    id: 'cl-3',
    workspace_id: 'ws-apex',
    name: 'Tanya Peterson',
    companyName: 'Aura Commercial Real Estate',
    email: 'tanya@auracre.com',
    phone: '+1 (510) 555-0155',
    status: 'lead',
    created_at: new Date('2026-04-05T14:00:00Z').toISOString(),
    updated_at: new Date('2026-04-05T14:00:00Z').toISOString(),
    created_by: 'mem-dang'
  }
];

const defaultProjects: Project[] = [
  {
    id: 'pr-riverfront',
    workspace_id: 'ws-apex',
    client_id: 'cl-2',
    name: 'Riverfront Phase II Outfitting',
    description: 'High-density interior conversion of surgical rooms, ICU ward, and medical consultation offices.',
    status: 'active',
    budget: 680000,
    start_date: '2026-05-01',
    end_date: '2026-08-30',
    created_at: new Date('2026-02-20T11:00:00Z').toISOString(),
    updated_at: new Date('2026-02-20T11:00:00Z').toISOString(),
    created_by: 'mem-marcus'
  },
  {
    id: 'pr-oakridge',
    workspace_id: 'ws-apex',
    client_id: 'cl-1',
    name: 'Oakridge Estate Excavation',
    description: 'Comprehensive civil earthworks, grading, utilities linkage, and retention pond excavations.',
    status: 'planning',
    budget: 320000,
    start_date: '2026-06-15',
    end_date: '2026-10-15',
    created_at: new Date('2026-03-10T11:00:00Z').toISOString(),
    updated_at: new Date('2026-03-10T11:00:00Z').toISOString(),
    created_by: 'mem-marcus'
  },
  {
    id: 'pr-greenretro',
    workspace_id: 'ws-apex',
    client_id: 'cl-3',
    name: 'HQ Green Retrofitting',
    description: 'Solar microgrid placement, thermal envelope enhancements, and HVAC automation integrations.',
    status: 'in_review',
    budget: 185000,
    start_date: '2026-04-01',
    end_date: '2026-05-25',
    created_at: new Date('2026-04-10T11:00:00Z').toISOString(),
    updated_at: new Date('2026-04-10T11:00:00Z').toISOString(),
    created_by: 'mem-elena'
  }
];

const defaultTasks: Task[] = [
  // Riverfront Phase II Outfitting Tasks
  {
    id: 'tsk-01',
    workspace_id: 'ws-apex',
    project_id: 'pr-riverfront',
    title: 'Obtain Clinical HVAC Certification',
    description: 'Acquire rigorous regional pressure and HEPA ratings certification files and verify intake sealing specs.',
    status_id: 'st-in_progress',
    priority: 'urgent',
    start_date: '2026-05-10',
    due_date: '2026-05-28',
    created_at: new Date('2026-05-01T08:00:00Z').toISOString(),
    updated_at: new Date('2026-05-15T15:00:00Z').toISOString(),
    created_by: 'mem-marcus',
    assignee_ids: ['mem-marcus', 'mem-dang'],
    blocked_by_ids: []
  },
  {
    id: 'tsk-02',
    workspace_id: 'ws-apex',
    project_id: 'pr-riverfront',
    title: 'Structural Seismic Dampener Verification',
    description: 'Elena to cross-examine engineering logs to confirm visual dampener torque alignments and structural seals.',
    status_id: 'st-blocked',
    priority: 'high',
    start_date: '2026-05-12',
    due_date: '2026-05-25',
    created_at: new Date('2026-05-01T09:00:00Z').toISOString(),
    updated_at: new Date('2026-05-18T10:00:00Z').toISOString(),
    created_by: 'mem-elena',
    assignee_ids: ['mem-elena'],
    blocked_by_ids: ['tsk-01'] // Blocked by obtaining clinical HVAC certification (structural inspections must wait)
  },
  {
    id: 'tsk-03',
    workspace_id: 'ws-apex',
    project_id: 'pr-riverfront',
    title: 'Draft Medical Gases Core Pipe Network',
    description: 'Establish clear piping routing maps for oxygen, vacuum, and nitrogen oxides. Submit for clinical lead review.',
    status_id: 'st-completed',
    priority: 'high',
    start_date: '2026-05-02',
    due_date: '2026-05-15',
    created_at: new Date('2026-05-01T10:00:00Z').toISOString(),
    updated_at: new Date('2026-05-14T17:00:00Z').toISOString(),
    created_by: 'mem-marcus',
    assignee_ids: ['mem-sarah', 'mem-marcus'],
    blocked_by_ids: []
  },
  {
    id: 'tsk-04',
    workspace_id: 'ws-apex',
    project_id: 'pr-riverfront',
    title: 'Install Copper Bactericidal Handles',
    description: 'Procure and mount 40 antimicrobial copper handles in major surgical ward entrances and common rest suites.',
    status_id: 'st-todo',
    priority: 'low',
    start_date: '2026-05-20',
    due_date: '2026-06-05',
    created_at: new Date('2026-05-02T11:00:00Z').toISOString(),
    updated_at: new Date('2026-05-02T11:00:00Z').toISOString(),
    created_by: 'mem-sarah',
    assignee_ids: ['mem-sarah'],
    blocked_by_ids: []
  },

  // Oakridge Estate Excavation Tasks
  {
    id: 'tsk-05',
    workspace_id: 'ws-apex',
    project_id: 'pr-oakridge',
    title: 'EPA Regional Moisture Core Sampling',
    description: 'Drill 6 geotechnical core boreholes to construct comprehensive structural soil moisture metrics.',
    status_id: 'st-todo',
    priority: 'medium',
    start_date: '2026-06-16',
    due_date: '2026-06-25',
    created_at: new Date('2026-05-10T09:00:00Z').toISOString(),
    updated_at: new Date('2026-05-10T09:00:00Z').toISOString(),
    created_by: 'mem-marcus',
    assignee_ids: ['mem-marcus'],
    blocked_by_ids: []
  },
  {
    id: 'tsk-06',
    workspace_id: 'ws-apex',
    project_id: 'pr-greenretro',
    title: 'Solar Inverter Automation Tuning',
    description: 'Tune the microgrid phase control filters to ensure clean back-feeding grids and limit power oscillations.',
    status_id: 'st-in_progress',
    priority: 'high',
    start_date: '2026-05-05',
    due_date: '2026-05-22',
    created_at: new Date('2026-05-04T10:00:00Z').toISOString(),
    updated_at: new Date('2026-05-15T09:00:00Z').toISOString(),
    created_by: 'mem-elena',
    assignee_ids: ['mem-elena', 'mem-dang'],
    blocked_by_ids: []
  }
];

const defaultComments: Comment[] = [
  {
    id: 'com-1',
    workspace_id: 'ws-apex',
    target_type: 'task',
    target_id: 'tsk-01',
    content: 'Contacted the EPA inspector regarding rating standards. They suggested submission via the expedited digital portal.',
    created_at: new Date('2026-05-12T14:30:00Z').toISOString(),
    created_by_name: 'Marcus Brody',
    created_by_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80',
    created_by: 'mem-marcus'
  },
  {
    id: 'com-2',
    workspace_id: 'ws-apex',
    target_type: 'task',
    target_id: 'tsk-01',
    content: 'Perfect, expedite it. The seismic dampener verification depends strictly on getting these HVAC ratings approved early.',
    created_at: new Date('2026-05-13T09:15:00Z').toISOString(),
    created_by_name: 'Elena Vance',
    created_by_avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80',
    created_by: 'mem-elena'
  }
];

const defaultActivityLogs: ActivityLog[] = [
  { id: 'al-1', workspace_id: 'ws-apex', user_name: 'Dang Kiem', action: 'initialized platform config', target_name: 'Apex Design & Build', target_type: 'workspace', created_at: new Date('2026-05-01T08:00:00Z').toISOString() },
  { id: 'al-2', workspace_id: 'ws-apex', user_name: 'Marcus Brody', action: 'drafted core task structure', target_name: 'Draft Medical Gases Core Pipe Network', target_type: 'task', created_at: new Date('2026-05-02T10:00:00Z').toISOString() },
  { id: 'al-3', workspace_id: 'ws-apex', user_name: 'Elena Vance', action: 'linked critical workspace dependencies', target_name: 'Structural Seismic Dampener Verification', target_type: 'task', created_at: new Date('2026-05-12T09:30:00Z').toISOString() },
  { id: 'al-4', workspace_id: 'ws-apex', user_name: 'Sarah Jenkins', action: 'marked task completed', target_name: 'Draft Medical Gases Core Pipe Network', target_type: 'task', created_at: new Date('2026-05-14T17:00:00Z').toISOString() },
];

const defaultKnowledgeDocs: KnowledgeDoc[] = [
  {
    id: 'doc-1',
    workspace_id: 'ws-apex',
    title: 'Standard Operating Procedure: HVAC Safety Ratings',
    category: 'Operational Guidelines',
    content: `## Clinical HVAC Protocols & Standards

This SOP governs testing limits for **ISO Class 7 and Class 8 cleanrooms** in surgical wards.

### Core Testing Criteria
1. **Differential Air Pressure Control**: Maintain positive rooms at a minimum relative draft gradient of \`+0.02 to +0.05 inches of water column (in wc)\`.
2. **HEPA Sealing Integrity**: Particulate testing must be completed at a high-efficiency count exceeding **99.97%**, limiting bypass channels.
3. **Emergency Recirculation Loops**: Exhaust loops must recycle or dump inside a visual buffer threshold of **45 seconds** of secondary blower activation.

### Checklist for Field Technicians
- [ ] Measure differential static pressures across structural draft seals.
- [ ] Leak test thermal bypass margins with custom smoke sticks.
- [ ] Verify standard rating placards are stamped on active panel enclosures.`,
    created_at: new Date('2026-04-10T11:00:00Z').toISOString(),
    updated_at: new Date('2026-04-15T16:00:00Z').toISOString(),
    created_by_name: 'Elena Vance'
  },
  {
    id: 'doc-2',
    workspace_id: 'ws-apex',
    title: 'Subcontract Alignment SOP',
    category: 'Legal & Procurement',
    content: `# Subcontractor Framework Agreement

Standard operations guidelines for outfitting scopes.

### Alignment Checkpoints
* **Bond Review**: Verify valid general liability limits surpassing $2M on commercial property contracts before mobilization.
* **Release Forms**: Collect unconditional progress lien waivers before releasing week-progress disbursements.
* **Safety Logs**: Daily toolbox meeting metrics must be uploaded via the collaborative builder portal prior to shift starts.`,
    created_at: new Date('2026-04-12T10:00:00Z').toISOString(),
    updated_at: new Date('2026-04-12T10:00:00Z').toISOString(),
    created_by_name: 'Marcus Brody'
  }
];

const defaultNotifications: Notification[] = [
  {
    id: 'nt-1',
    workspace_id: 'ws-apex',
    user_id: 'mem-dang',
    title: 'Assigned to Blocked Task',
    content: 'Elena Vance assigned you to task "Obtain Clinical HVAC Certification" which is blocking "Structural Seismic Dampener Verification".',
    is_read: false,
    created_at: new Date('2026-05-18T10:30:00Z').toISOString(),
    link_target: { type: 'task', id: 'tsk-01' }
  },
  {
    id: 'nt-2',
    workspace_id: 'ws-apex',
    user_id: 'mem-dang',
    title: 'New High-Rise Client Approved',
    content: 'Marcus Brody created client profile "Oakridge Developments" containing 1 planner project.',
    is_read: true,
    created_at: new Date('2026-05-15T09:00:00Z').toISOString()
  }
];

// LuTrack In-Memory Local Database Engine with Synchronized State Handlers
export class LuTrackDB {
  private static getStored<T>(key: string, defaultVal: T): T {
    if (typeof window === 'undefined') return defaultVal;
    try {
      const data = localStorage.getItem(`lutrack_${key}`);
      return data ? JSON.parse(data) : defaultVal;
    } catch {
      return defaultVal;
    }
  }

  private static setStored<T>(key: string, val: T) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(`lutrack_${key}`, JSON.stringify(val));
    } catch (e) {
      console.error("LuTrack local space writing failure:", e);
    }
  }

  // Raw Database gets
  static getWorkspaces(): Workspace[] { return this.getStored('workspaces', defaultWorkspaces); }
  static getMembers(): WorkspaceMember[] { return this.getStored('members', defaultMembers); }
  static getStatuses(): TaskStatus[] { return this.getStored('statuses', defaultStatuses); }
  static getClients(): Client[] { return this.getStored('clients', defaultClients); }
  static getProjects(): Project[] { return this.getStored('projects', defaultProjects); }
  static getTasks(): Task[] { return this.getStored('tasks', defaultTasks); }
  static getComments(): Comment[] { return this.getStored('comments', defaultComments); }
  static getActivityLogs(): ActivityLog[] { return this.getStored('activity_logs', defaultActivityLogs); }
  static getKnowledgeDocs(): KnowledgeDoc[] { return this.getStored('knowledge_docs', defaultKnowledgeDocs); }
  static getNotifications(): Notification[] { return this.getStored('notifications', defaultNotifications); }

  // Set updates
  static saveWorkspaces(list: Workspace[]) { this.setStored('workspaces', list); }
  static saveMembers(list: WorkspaceMember[]) { this.setStored('members', list); }
  static saveStatuses(list: TaskStatus[]) { this.setStored('statuses', list); }
  static saveClients(list: Client[]) { this.setStored('clients', list); }
  static saveProjects(list: Project[]) { this.setStored('projects', list); }
  static saveTasks(list: Task[]) { this.setStored('tasks', list); }
  static saveComments(list: Comment[]) { this.setStored('comments', list); }
  static saveActivityLogs(list: ActivityLog[]) { this.setStored('activity_logs', list); }
  static saveKnowledgeDocs(list: KnowledgeDoc[]) { this.setStored('knowledge_docs', list); }
  static saveNotifications(list: Notification[]) { this.setStored('notifications', list); }

  // Active user helper (Hardcoded or switchable developer profile)
  static getActiveMemberId(workspaceId: string): string {
    const list = this.getMembers();
    const found = list.find(m => m.workspace_id === workspaceId && m.user_id === 'user-dang');
    return found ? found.id : 'mem-dang';
  }

  // Operational State mutations wrapper
  static logActivity(workspaceId: string, userName: string, action: string, targetName: string, targetType: ActivityLog['target_type']) {
    const logs = this.getActivityLogs();
    const newLog: ActivityLog = {
      id: `al-${generateId()}`,
      workspace_id: workspaceId,
      user_name: userName,
      action,
      target_name: targetName,
      target_type: targetType,
      created_at: new Date().toISOString()
    };
    this.saveActivityLogs([newLog, ...logs].slice(0, 100)); // Limit of 100 items
  }

  static triggerNotification(workspaceId: string, userId: string, title: string, content: string, link_target?: Notification['link_target']) {
    const notifications = this.getNotifications();
    const newNotification: Notification = {
      id: `nt-${generateId()}`,
      workspace_id: workspaceId,
      user_id: userId,
      title,
      content,
      is_read: false,
      created_at: new Date().toISOString(),
      link_target
    };
    this.saveNotifications([newNotification, ...notifications]);
  }
}
