import { NextRequest, NextResponse } from 'next/server';
import { readStatuses, writeStatuses } from '../../../lib/serverDb';
import { TaskStatus } from '../../../lib/types';

// Helper to generate a small unique ID
const generateId = () => Math.random().toString(36).substring(2, 11);

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get('workspace_id');
    
    let statuses = readStatuses();
    
    if (workspaceId) {
      statuses = statuses.filter(s => s.workspace_id === workspaceId);
    }
    
    // Sort by order alphabetically or order ascending
    statuses.sort((a, b) => a.order - b.order);
    
    return NextResponse.json({ success: true, statuses }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { workspace_id, name, order, color } = body;
    
    if (!workspace_id || !name) {
      return NextResponse.json(
        { success: false, error: 'Missing required parameters: workspace_id and name are essential' },
        { status: 400 }
      );
    }
    
    const statuses = readStatuses();
    
    // Check duplication of status name in same workspace
    const isDuplicate = statuses.some(
      s => s.workspace_id === workspace_id && s.name.toLowerCase() === name.toLowerCase()
    );
    if (isDuplicate) {
      return NextResponse.json(
        { success: false, error: `A status with name "${name}" already exists in this workspace.` },
        { status: 400 }
      );
    }
    
    const newStatus: TaskStatus = {
      id: `st-${generateId()}`,
      workspace_id,
      name: name.toLowerCase().replace(/\s+/g, '_'),
      label: name, // Using provided name as display label
      color: color || 'bg-slate-100 border-slate-200 text-slate-700',
      order: typeof order === 'number' ? order : statuses.filter(s => s.workspace_id === workspace_id).length
    };
    
    statuses.push(newStatus);
    writeStatuses(statuses);
    
    return NextResponse.json({ success: true, status: newStatus }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
