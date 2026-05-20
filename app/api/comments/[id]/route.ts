import { NextRequest, NextResponse } from 'next/server';
import { readComments, writeComments, readCommentTargets, writeCommentTargets } from '../../../../lib/serverDb';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { content } = await req.json();

    if (!content) {
      return NextResponse.json({ success: false, error: 'content is required' }, { status: 400 });
    }

    const comments = readComments();
    const index = comments.findIndex(c => c.id === id);

    if (index === -1) {
      return NextResponse.json({ success: false, error: 'Comment not found' }, { status: 404 });
    }

    const currentComment = comments[index];
    currentComment.content = content;
    currentComment.updated_at = new Date().toISOString();

    comments[index] = currentComment;
    writeComments(comments);

    return NextResponse.json({ success: true, comment: currentComment }, { status: 200 });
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

    const comments = readComments();
    const commentToDelete = comments.find(c => c.id === id);

    if (!commentToDelete) {
      return NextResponse.json({ success: false, error: 'Comment not found' }, { status: 404 });
    }

    // Delete comment
    const updatedComments = comments.filter(c => c.id !== id);
    writeComments(updatedComments);

    // Delete target associations (polymorphic matching)
    const targets = readCommentTargets();
    const updatedTargets = targets.filter(t => t.comment_id !== id);
    writeCommentTargets(updatedTargets);

    return NextResponse.json({ 
      success: true, 
      message: 'Comment and its polymorphic link row deleted successfully.' 
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
