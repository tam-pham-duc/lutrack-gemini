import { NextRequest, NextResponse } from 'next/server';
import { readComments, readCommentTargets, writeComments, writeCommentTargets } from '../../../lib/serverDb';
import { Comment, CommentTable, CommentTargetTable } from '../../../lib/types';

// Helper to generate unique ID
const generateId = () => Math.random().toString(36).substring(2, 11);

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get('workspace_id');
    const targetType = searchParams.get('target_type');
    const targetId = searchParams.get('target_id');

    if (!workspaceId) {
      return NextResponse.json({ success: false, error: 'workspace_id is required' }, { status: 400 });
    }

    const commentsTable = readComments();
    const commentTargetsTable = readCommentTargets();

    // Find comments in this workspace
    const workspaceComments = commentsTable.filter(c => c.workspace_id === workspaceId);

    // Perform a polymorphic join to merge attributes
    let joinedComments: Comment[] = workspaceComments.map(c => {
      const targetRow = commentTargetsTable.find(t => t.comment_id === c.id);
      return {
        id: c.id,
        workspace_id: c.workspace_id,
        target_type: targetRow ? targetRow.target_type : 'task',
        target_id: targetRow ? targetRow.target_id : '',
        content: c.content,
        created_at: c.created_at,
        created_by_name: c.created_by_name,
        created_by_avatar: c.created_by_avatar,
        created_by: c.created_by
      };
    });

    // Handle polymorphic filters if specified
    if (targetType) {
      joinedComments = joinedComments.filter(jc => jc.target_type === targetType);
    }
    if (targetId) {
      joinedComments = joinedComments.filter(jc => jc.target_id === targetId);
    }

    // Sort: newest comments first
    joinedComments.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return NextResponse.json({ success: true, comments: joinedComments }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { workspace_id, content, target_type, target_id, created_by, created_by_name, created_by_avatar } = body;

    if (!workspace_id || !content || !target_type || !target_id || !created_by) {
      return NextResponse.json(
        { success: false, error: 'Missing required parameters: workspace_id, content, target_type, target_id, and created_by are required' },
        { status: 400 }
      );
    }

    const commentsTable = readComments();
    const commentTargetsTable = readCommentTargets();

    const timestamp = new Date().toISOString();
    const commentId = `com-${generateId()}`;

    // Create record in the comments table (standard audit fields: created_at, updated_at)
    const newCommentRow: CommentTable = {
      id: commentId,
      workspace_id,
      content,
      created_at: timestamp,
      updated_at: timestamp,
      created_by,
      created_by_name: created_by_name || 'Anonymous User',
      created_by_avatar: created_by_avatar || ''
    };

    // Create record in comment_targets table to link polymorphically
    const newTargetLink: CommentTargetTable = {
      id: `cmt-${generateId()}`,
      comment_id: commentId,
      target_type,
      target_id
    };

    commentsTable.push(newCommentRow);
    commentTargetsTable.push(newTargetLink);

    writeComments(commentsTable);
    writeCommentTargets(commentTargetsTable);

    const fullComment: Comment = {
      id: commentId,
      workspace_id,
      target_type,
      target_id,
      content,
      created_at: timestamp,
      created_by,
      created_by_name: newCommentRow.created_by_name,
      created_by_avatar: newCommentRow.created_by_avatar
    };

    return NextResponse.json({ success: true, comment: fullComment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
