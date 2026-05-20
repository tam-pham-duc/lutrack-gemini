export type WorkspaceRole = 'owner' | 'admin' | 'manager' | 'member' | 'guest';

export interface Workspace {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  name: string;
  email: string;
  role: WorkspaceRole;
  avatar_url?: string;
}

export interface Client {
  id: string;
  workspace_id: string;
  name: string;
  companyName: string;
  email: string;
  phone: string;
  status: 'active' | 'lead' | 'inactive';
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface Project {
  id: string;
  workspace_id: string;
  client_id: string | null;
  name: string;
  description: string;
  status: 'planning' | 'active' | 'in_review' | 'completed' | 'on_hold';
  budget?: number;
  start_date?: string;
  end_date?: string;
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface TaskStatus {
  id: string;
  workspace_id: string;
  name: string;
  label: string;
  color: string; // Tailwind bg color class
  order: number;
}

export interface TaskChecklistItem {
  title: string;
  description: string;
  priority: string;
  done?: boolean;
}

export interface Task {
  id: string;
  workspace_id: string;
  project_id: string | null;
  title: string;
  description: string;
  status_id: string; // refers to TaskStatus.id
  priority: 'low' | 'medium' | 'high' | 'urgent';
  start_date?: string;
  due_date?: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  assignee_ids: string[]; // references of WorkspaceMember.id
  blocked_by_ids: string[]; // list of Task.ids that block this task
  checklist?: TaskChecklistItem[];
}

export interface Comment {
  id: string;
  workspace_id: string;
  target_type: 'task' | 'project' | 'document';
  target_id: string; // task_id or project_id or doc_id
  content: string;
  created_at: string;
  created_by_name: string;
  created_by_avatar?: string;
  created_by: string; // user member id
}

export interface CommentTable {
  id: string;
  workspace_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  created_by: string; // member id
  created_by_name: string;
  created_by_avatar?: string;
}

export interface CommentTargetTable {
  id: string;
  comment_id: string;
  target_type: 'task' | 'project' | 'document';
  target_id: string;
}

export interface ActivityLog {
  id: string;
  workspace_id: string;
  user_name: string;
  action: string; // e.g., "created task", "changed status", "added comment"
  target_name: string; // name of task or project
  target_type: 'task' | 'project' | 'client' | 'document' | 'workspace';
  created_at: string;
}

export interface KnowledgeDoc {
  id: string;
  workspace_id: string;
  title: string;
  content: string; // Markdown supported
  category: string;
  created_at: string;
  updated_at: string;
  created_by_name: string;
}

export interface Notification {
  id: string;
  workspace_id: string;
  user_id: string; // destination user member id
  title: string;
  content: string;
  is_read: boolean;
  created_at: string;
  link_target?: {
    type: 'task' | 'project' | 'document';
    id: string;
  };
}
