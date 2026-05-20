import fs from 'fs';
import path from 'path';
import { TaskStatus, CommentTable, CommentTargetTable } from './types';

// Storage file route
const DB_FILE = path.join(process.cwd(), '/tmp/lutrack_statuses.json');
const COMMENTS_DB_FILE = path.join(process.cwd(), '/tmp/lutrack_comments.json');
const TARGETS_DB_FILE = path.join(process.cwd(), '/tmp/lutrack_comment_targets.json');

const defaultStatuses: TaskStatus[] = [
  { id: 'st-backlog', workspace_id: 'ws-apex', name: 'backlog', label: 'Backlog', color: 'bg-slate-100 border-slate-200 text-slate-700', order: 0 },
  { id: 'st-todo', workspace_id: 'ws-apex', name: 'todo', label: 'To Do', color: 'bg-blue-100 border-blue-200 text-blue-800', order: 1 },
  { id: 'st-in_progress', workspace_id: 'ws-apex', name: 'in_progress', label: 'In Progress', color: 'bg-amber-100 border-amber-200 text-amber-800', order: 2 },
  { id: 'st-blocked', workspace_id: 'ws-apex', name: 'blocked', label: 'Blocked', color: 'bg-rose-100 border-rose-200 text-rose-800', order: 3 },
  { id: 'st-completed', workspace_id: 'ws-apex', name: 'completed', label: 'Completed', color: 'bg-emerald-100 border-emerald-200 text-emerald-800', order: 4 },
  
  { id: 'st-sy-backlog', workspace_id: 'ws-synergy', name: 'backlog', label: 'Backlog', color: 'bg-slate-100 border-slate-200 text-slate-705', order: 0 },
  { id: 'st-sy-todo', workspace_id: 'ws-synergy', name: 'todo', label: 'To Do', color: 'bg-blue-100 border-blue-200 text-blue-800', order: 1 },
  { id: 'st-sy-in_progress', workspace_id: 'ws-synergy', name: 'in_progress', label: 'In Progress', color: 'bg-amber-100 border-amber-200 text-amber-800', order: 2 },
  { id: 'st-sy-blocked', workspace_id: 'ws-synergy', name: 'blocked', label: 'Blocked', color: 'bg-rose-100 border-rose-200 text-rose-800', order: 3 },
  { id: 'st-sy-completed', workspace_id: 'ws-synergy', name: 'completed', label: 'Completed', color: 'bg-emerald-100 border-emerald-200 text-emerald-800', order: 4 },
];

let inMemoryStatuses: TaskStatus[] = [...defaultStatuses];

function ensureDir() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function readStatuses(): TaskStatus[] {
  try {
    ensureDir();
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultStatuses, null, 2));
      return defaultStatuses;
    }
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    inMemoryStatuses = JSON.parse(content);
    return inMemoryStatuses;
  } catch (error) {
    console.error("Failed to read server DB file, using memory storage:", error);
    return inMemoryStatuses;
  }
}

export function writeStatuses(statuses: TaskStatus[]): boolean {
  try {
    ensureDir();
    inMemoryStatuses = statuses;
    fs.writeFileSync(DB_FILE, JSON.stringify(statuses, null, 2));
    return true;
  } catch (error) {
    console.error("Failed to write to server DB file, using memory storage:", error);
    return false;
  }
}

const defaultCommentsTable: CommentTable[] = [
  {
    id: 'com-1',
    workspace_id: 'ws-apex',
    content: 'Contacted the EPA inspector regarding rating standards. They suggested submission via the expedited digital portal.',
    created_at: new Date('2026-05-12T14:30:00Z').toISOString(),
    updated_at: new Date('2026-05-12T14:30:00Z').toISOString(),
    created_by: 'mem-marcus',
    created_by_name: 'Marcus Brody',
    created_by_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80'
  },
  {
    id: 'com-2',
    workspace_id: 'ws-apex',
    content: 'Perfect, expedite it. The seismic dampener verification depends strictly on getting these HVAC ratings approved early.',
    created_at: new Date('2026-05-13T09:15:00Z').toISOString(),
    updated_at: new Date('2026-05-13T09:15:00Z').toISOString(),
    created_by: 'mem-elena',
    created_by_name: 'Elena Vance',
    created_by_avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=facearea&facepad=2&w=128&h=128&q=80'
  }
];

const defaultCommentTargetsTable: CommentTargetTable[] = [
  {
    id: 'cmt-1',
    comment_id: 'com-1',
    target_type: 'task',
    target_id: 'tsk-01'
  },
  {
    id: 'cmt-2',
    comment_id: 'com-2',
    target_type: 'task',
    target_id: 'tsk-01'
  }
];

let inMemoryComments: CommentTable[] = [...defaultCommentsTable];
let inMemoryCommentTargets: CommentTargetTable[] = [...defaultCommentTargetsTable];

// For Comments Table
export function readComments(): CommentTable[] {
  try {
    const dir = path.dirname(COMMENTS_DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(COMMENTS_DB_FILE)) {
      fs.writeFileSync(COMMENTS_DB_FILE, JSON.stringify(defaultCommentsTable, null, 2));
      return defaultCommentsTable;
    }
    const content = fs.readFileSync(COMMENTS_DB_FILE, 'utf-8');
    inMemoryComments = JSON.parse(content);
    return inMemoryComments;
  } catch (error) {
    console.error("Failed to read server Comments DB file:", error);
    return inMemoryComments;
  }
}

export function writeComments(comments: CommentTable[]): boolean {
  try {
    const dir = path.dirname(COMMENTS_DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    inMemoryComments = comments;
    fs.writeFileSync(COMMENTS_DB_FILE, JSON.stringify(comments, null, 2));
    return true;
  } catch (error) {
    console.error("Failed to write to server Comments DB file:", error);
    return false;
  }
}

// For Comment Targets Table
export function readCommentTargets(): CommentTargetTable[] {
  try {
    const dir = path.dirname(TARGETS_DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(TARGETS_DB_FILE)) {
      fs.writeFileSync(TARGETS_DB_FILE, JSON.stringify(defaultCommentTargetsTable, null, 2));
      return defaultCommentTargetsTable;
    }
    const content = fs.readFileSync(TARGETS_DB_FILE, 'utf-8');
    inMemoryCommentTargets = JSON.parse(content);
    return inMemoryCommentTargets;
  } catch (error) {
    console.error("Failed to read server Comment Targets DB file:", error);
    return inMemoryCommentTargets;
  }
}

export function writeCommentTargets(targets: CommentTargetTable[]): boolean {
  try {
    const dir = path.dirname(TARGETS_DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    inMemoryCommentTargets = targets;
    fs.writeFileSync(TARGETS_DB_FILE, JSON.stringify(targets, null, 2));
    return true;
  } catch (error) {
    console.error("Failed to write to server Comment Targets DB file:", error);
    return false;
  }
}
