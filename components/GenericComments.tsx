'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  Send, 
  Trash2, 
  Edit2, 
  Check, 
  X, 
  Clock, 
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Comment } from '../lib/types';

interface GenericCommentsProps {
  workspaceId: string;
  targetType: 'task' | 'project' | 'document';
  targetId: string;
  currentMemberId: string;
  currentMemberName: string;
  currentMemberAvatar?: string;
  onCommentChange?: () => void;
}

export function GenericComments({
  workspaceId,
  targetType,
  targetId,
  currentMemberId,
  currentMemberName,
  currentMemberAvatar,
  onCommentChange
}: GenericCommentsProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [newComment, setNewComment] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  
  // Track comment editing state
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<string>('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  
  // Track comment deleting state
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchComments = async () => {
      if (!workspaceId || !targetId) return;
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/comments?workspace_id=${workspaceId}&target_type=${targetType}&target_id=${targetId}`);
        const data = await res.json();
        if (data.success && active) {
          setComments(data.comments);
        } else if (!data.success) {
          throw new Error(data.error || 'Failed to fetch comments');
        }
      } catch (err: any) {
        console.error(err);
        if (active) setError('Could not retrieve notes stream');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchComments();

    return () => {
      active = false;
    };
  }, [workspaceId, targetType, targetId]);

  // Submit comment
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;

    try {
      setSubmitting(true);
      setError(null);
      
      const payload = {
        workspace_id: workspaceId,
        target_type: targetType,
        target_id: targetId,
        content: newComment.trim(),
        created_by: currentMemberId,
        created_by_name: currentMemberName,
        created_by_avatar: currentMemberAvatar || ''
      };

      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setNewComment('');
        // Append newly created comment or refresh stream
        setComments(prev => [data.comment, ...prev]);
        if (onCommentChange) onCommentChange();
      } else {
        throw new Error(data.error || 'Failed to submit comment');
      }
    } catch (err: any) {
      setError(err.message || 'Error publishing comment');
    } finally {
      setSubmitting(false);
    }
  };

  // Start inline editing
  const startEditing = (commentId: string, text: string) => {
    setEditingCommentId(commentId);
    setEditingText(text);
  };

  // Cancel inline editing
  const cancelEditing = () => {
    setEditingCommentId(null);
    setEditingText('');
  };

  // Save updated comment
  const handleUpdate = async (commentId: string) => {
    if (!editingText.trim() || updatingId) return;

    try {
      setUpdatingId(commentId);
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: editingText.trim() }),
      });

      const data = await res.json();
      if (data.success) {
        setComments(prev => 
          prev.map(c => c.id === commentId ? { ...c, content: editingText.trim() } : c)
        );
        cancelEditing();
        if (onCommentChange) onCommentChange();
      } else {
        throw new Error(data.error || 'Update failed');
      }
    } catch (err: any) {
      alert(err.message || 'Error updating comment');
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete comment
  const handleDelete = async (commentId: string) => {
    try {
      setDeletingId(commentId);
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (data.success) {
        setComments(prev => prev.filter(c => c.id !== commentId));
        if (onCommentChange) onCommentChange();
      } else {
        throw new Error(data.error || 'Delete failed');
      }
    } catch (err: any) {
      alert(err.message || 'Error deleting comment');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div id={`comments-${targetType}-${targetId}`} className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <MessageSquare className="h-4 w-4 text-indigo-500" />
          Annotation Logs ({comments.length})
        </span>
        {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-2.5 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 text-xs">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Comment timeline stream */}
      <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 select-none">
        {loading && comments.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-slate-400 gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
            <span className="text-xs">Synchronizing comments...</span>
          </div>
        ) : comments.length === 0 ? (
          <p className="text-[11px] text-slate-400 italic py-4">No logged commentary or records filed for this {targetType}.</p>
        ) : (
          <div className="space-y-2.5">
            <AnimatePresence initial={false}>
              {comments.map((c) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-3 bg-slate-50 hover:bg-slate-100/70 border border-slate-100/90 rounded-xl flex gap-3 text-xs leading-relaxed transition-colors"
                >
                  {/* User Avatar */}
                  {c.created_by_avatar ? (
                    <img 
                      src={c.created_by_avatar} 
                      className="h-7 w-7 rounded-lg object-cover mt-0.5 shadow-sm" 
                      alt={c.created_by_name}
                    />
                  ) : (
                    <div className="h-7 w-7 rounded-lg bg-indigo-50 border border-indigo-100 font-bold text-indigo-600 text-[11px] flex items-center justify-center shadow-sm">
                      {c.created_by_name ? c.created_by_name[0].toUpperCase() : 'U'}
                    </div>
                  )}

                  {/* Comment Body */}
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-800">{c.created_by_name}</span>
                        <span className="text-[9px] text-slate-400 flex items-center gap-1 font-mono">
                          <Clock className="h-2.5 w-2.5" />
                          {new Date(c.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Controls (Only display if user is the comment creator) */}
                      {c.created_by === currentMemberId && (
                        <div className="flex items-center gap-1.5 opacity-40 hover:opacity-100 transition-opacity">
                          {editingCommentId !== c.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => startEditing(c.id, c.content)}
                                className="p-1 text-slate-500 hover:text-indigo-600 rounded hover:bg-slate-200 transition-colors"
                                title="Edit annotation"
                              >
                                <Edit2 className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(c.id)}
                                className="p-1 text-slate-500 hover:text-rose-600 rounded hover:bg-slate-200 transition-colors"
                                disabled={deletingId === c.id}
                                title="Remove annotation"
                              >
                                {deletingId === c.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin text-rose-500" />
                                ) : (
                                  <Trash2 className="h-3 w-3" />
                                )}
                              </button>
                            </>
                          ) : null}
                        </div>
                      )}
                    </div>

                    {/* Content text or Editor Input */}
                    {editingCommentId === c.id ? (
                      <div className="mt-1 space-y-2">
                        <textarea
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="w-full bg-white border border-slate-300 text-xs p-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          rows={2}
                        />
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={cancelEditing}
                            className="p-1 px-2 text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded text-[10px] font-semibold flex items-center gap-1"
                          >
                            <X className="h-3 w-3" /> Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdate(c.id)}
                            className="p-1 px-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-semibold flex items-center gap-1"
                            disabled={updatingId === c.id}
                          >
                            {updatingId === c.id ? (
                              <Loader2 className="h-3 w-3 animate-spin text-white" />
                            ) : (
                              <Check className="h-3 w-3" />
                            )}
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-600 text-xs whitespace-pre-wrap">{c.content}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* New Note submission block */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          placeholder={`Annotate ${targetType} details...`}
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="flex-1 bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 text-xs py-2 px-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors"
          disabled={submitting}
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs p-2 px-4.5 rounded-xl inline-flex items-center gap-1.5 shadow-sm hover:shadow active:scale-95 transition-all"
          disabled={!newComment.trim() || submitting}
        >
          {submitting ? (
            <Loader2 className="h-3 w-3 animate-spin text-white" />
          ) : (
            <>
              <Send className="h-3 w-3" />
              <span>Send</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
