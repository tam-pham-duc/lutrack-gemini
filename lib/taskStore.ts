import { Task } from './types';
import { LuTrackDB } from './store';

type Listener = () => void;

class UnifiedTaskStoreClass {
  private tasks: Task[] = [];
  
  // High-performance O(1) index tables
  private taskMap: Map<string, Task> = new Map();
  private indexByWorkspace: Map<string, string[]> = new Map();
  private indexByProject: Map<string, string[]> = new Map();
  private indexByStatus: Map<string, string[]> = new Map();
  
  // Event pub/sub listeners
  private listeners: Set<Listener> = new Set();

  /**
   * Re-index all tasks in the store to optimize retrieval speeds
   */
  private rebuildIndices() {
    this.taskMap.clear();
    this.indexByWorkspace.clear();
    this.indexByProject.clear();
    this.indexByStatus.clear();

    for (const task of this.tasks) {
      this.taskMap.set(task.id, task);

      // Index by Workspace
      if (task.workspace_id) {
        const workspaceId = task.workspace_id;
        const currentWS = this.indexByWorkspace.get(workspaceId) || [];
        currentWS.push(task.id);
        this.indexByWorkspace.set(workspaceId, currentWS);
      }

      // Index by Project
      if (task.project_id) {
        const projId = task.project_id;
        const currentProj = this.indexByProject.get(projId) || [];
        currentProj.push(task.id);
        this.indexByProject.set(projId, currentProj);
      }

      // Index by Status
      if (task.status_id) {
        const statusId = task.status_id;
        const currentStatus = this.indexByStatus.get(statusId) || [];
        currentStatus.push(task.id);
        this.indexByStatus.set(statusId, currentStatus);
      }
    }
  }

  /**
   * Load/Refresh tasks from source of truth
   */
  public initialize(initialTasks: Task[]) {
    this.tasks = [...initialTasks];
    this.rebuildIndices();
    this.notify();
  }

  /**
   * Subscribe to live state updates
   */
  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach(listener => {
      try {
        listener();
      } catch (err) {
        console.error('Error on TaskStore subscriber notification:', err);
      }
    });
  }

  // --- ACCESSORS ---

  public getAllTasks(): Task[] {
    return this.tasks;
  }

  /**
   * Target single task lookup: O(1) performance
   */
  public getTask(id: string): Task | undefined {
    return this.taskMap.get(id);
  }

  /**
   * Retrieve pre-filtered tasks based on workspace ID: O(N) but optimized to index keys
   */
  public getTasksByWorkspace(workspaceId: string): Task[] {
    const taskIds = this.indexByWorkspace.get(workspaceId) || [];
    return taskIds
      .map(id => this.taskMap.get(id))
      .filter((t): t is Task => !!t);
  }

  /**
   * Retrieve pre-filtered tasks based on project ID: O(1) keys index
   */
  public getTasksByProject(projectId: string): Task[] {
    const taskIds = this.indexByProject.get(projectId) || [];
    return taskIds
      .map(id => this.taskMap.get(id))
      .filter((t): t is Task => !!t);
  }

  /**
   * Retrieve pre-filtered tasks based on status ID: O(1) keys index
   */
  public getTasksByStatus(statusId: string): Task[] {
    const taskIds = this.indexByStatus.get(statusId) || [];
    return taskIds
      .map(id => this.taskMap.get(id))
      .filter((t): t is Task => !!t);
  }

  // --- ACTIONS (MUTATIONS) ---

  /**
   * Add a new task to the central store
   */
  public addTask(task: Task, onPersist?: () => void) {
    this.tasks = [task, ...this.tasks];
    this.rebuildIndices();
    
    // Save to the relational entity client-side storage
    LuTrackDB.saveTasks(this.tasks);
    
    if (onPersist) onPersist();
    this.notify();
  }

  /**
   * Update a task in the central store
   */
  public updateTask(updatedTask: Task, onPersist?: () => void) {
    this.tasks = this.tasks.map(t => 
      t.id === updatedTask.id ? { ...updatedTask, updated_at: new Date().toISOString() } : t
    );
    this.rebuildIndices();
    
    // Save to database
    LuTrackDB.saveTasks(this.tasks);
    
    if (onPersist) onPersist();
    this.notify();
  }

  /**
   * Remove a task from the central store
   */
  public deleteTask(id: string, onPersist?: () => void) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.rebuildIndices();
    
    // Save to database
    LuTrackDB.saveTasks(this.tasks);
    
    if (onPersist) onPersist();
    this.notify();
  }

  /**
   * Synchronize the state with an updated batch of tasks (e.g. on workspace switcher reloadSync)
   */
  public sync(updatedTasks: Task[]) {
    this.tasks = [...updatedTasks];
    this.rebuildIndices();
    this.notify();
  }
}

// Singleton Store instance
export const UnifiedTaskStore = new UnifiedTaskStoreClass();

// React hook to access and subscribe to the Unified task store seamlessly
import { useState, useEffect } from 'react';

export function useUnifiedTasks(workspaceId?: string) {
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = UnifiedTaskStore.subscribe(() => {
      forceUpdate({});
    });
    return unsubscribe;
  }, []);

  const tasks = workspaceId 
    ? UnifiedTaskStore.getTasksByWorkspace(workspaceId)
    : UnifiedTaskStore.getAllTasks();

  return {
    tasks,
    // Store Actions
    addTask: (task: Task, onPersist?: () => void) => UnifiedTaskStore.addTask(task, onPersist),
    updateTask: (task: Task, onPersist?: () => void) => UnifiedTaskStore.updateTask(task, onPersist),
    deleteTask: (id: string, onPersist?: () => void) => UnifiedTaskStore.deleteTask(id, onPersist),
    // Performance access patterns
    getTask: (id: string) => UnifiedTaskStore.getTask(id),
    getTasksByProject: (projectId: string) => UnifiedTaskStore.getTasksByProject(projectId),
    getTasksByStatus: (statusId: string) => UnifiedTaskStore.getTasksByStatus(statusId),
    syncTasks: (currentTasks: Task[]) => UnifiedTaskStore.sync(currentTasks)
  };
}
