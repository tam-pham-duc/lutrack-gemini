import { NextRequest, NextResponse } from 'next/server';
import { readStatuses, writeStatuses } from '../../../../lib/serverDb';
import { LuTrackDB } from '../../../../lib/store';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, order, color } = body;
    
    const statuses = readStatuses();
    const index = statuses.findIndex(s => s.id === id);
    
    if (index === -1) {
      return NextResponse.json({ success: false, error: 'Task status not found' }, { status: 404 });
    }
    
    const currentStatus = statuses[index];
    
    if (name) {
      currentStatus.label = name;
      currentStatus.name = name.toLowerCase().replace(/\s+/g, '_');
    }
    if (typeof order === 'number') {
      currentStatus.order = order;
    }
    if (color) {
      currentStatus.color = color;
    }
    
    statuses[index] = currentStatus;
    writeStatuses(statuses);
    
    return NextResponse.json({ success: true, status: currentStatus }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const statuses = readStatuses();
    const statusToDelete = statuses.find(s => s.id === id);
    
    if (!statusToDelete) {
      return NextResponse.json({ success: false, error: 'Task status not found' }, { status: 404 });
    }
    
    // Check if it is the only status in the workspace. We should not allow deleting the last remaining status.
    const workspaceId = statusToDelete.workspace_id;
    const siblings = statuses.filter(s => s.workspace_id === workspaceId);
    if (siblings.length <= 1) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete the last remaining status in this workspace. Create another one first.' },
        { status: 400 }
      );
    }
    
    // Find backup status to reassign tasks (any sibling status)
    const backupStatus = siblings.find(s => s.id !== id);
    if (!backupStatus) {
      return NextResponse.json(
        { success: false, error: 'Backup status not found' },
        { status: 400 }
      );
    }
    
    // Remove status from server-side database representation
    const updatedStatuses = statuses.filter(s => s.id !== id);
    writeStatuses(updatedStatuses);
    
    // Cascade task associations in the server-side proxy
    if (typeof window !== 'undefined') {
      // Clean target client state tasks inside localStorage as well if executing
      const allTasks = LuTrackDB.getTasks();
      const updatedTasks = allTasks.map(t => {
        if (t.workspace_id === workspaceId && t.status_id === id) {
          return { ...t, status_id: backupStatus.id };
        }
        return t;
      });
      LuTrackDB.saveTasks(updatedTasks);
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Status deleted successfully. Associated tasks reassigned.',
      reassignedTo: backupStatus.id 
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
