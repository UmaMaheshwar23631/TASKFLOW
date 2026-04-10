import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function CommentsPanel({ taskId }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!taskId) return;
    api.get(`/tasks/${taskId}/comments`)
      .then((res) => setComments(res.data.comments))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [taskId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/tasks/${taskId}/comments`, { body });
      setComments((prev) => [...prev, res.data.comment]);
      setBody('');
      addToast('Comment added', 'success');
    } catch {
      addToast('Failed to add comment', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await api.delete(`/tasks/${taskId}/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      addToast('Comment deleted', 'info');
    } catch {
      addToast('Failed to delete comment', 'error');
    }
  };

  return (
    <div style={{ marginTop: '1.5rem' }}>
      <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '0.75rem' }}>
        💬 Comments {!loading && `(${comments.length})`}
      </h4>

      {loading ? (
        <div style={{ padding: '1rem', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto' }} />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
          {comments.length === 0 && (
            <p style={{ fontSize: '0.85rem', color: 'var(--gray-400)', fontStyle: 'italic' }}>
              No comments yet. Be the first!
            </p>
          )}
          {comments.map((c) => (
            <div
              key={c._id}
              style={{
                background: 'var(--gray-50)',
                border: '1px solid var(--gray-200)',
                borderRadius: 8,
                padding: '0.6rem 0.85rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--gray-700)' }}>
                  {c.author.name}
                </span>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>
                    {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                  {c.author._id === user?._id && (
                    <button
                      onClick={() => handleDelete(c._id)}
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        fontSize: '0.75rem', color: 'var(--gray-400)', padding: '0 2px',
                      }}
                      title="Delete comment"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--gray-700)', margin: 0, lineHeight: 1.5 }}>
                {c.body}
              </p>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          className="form-input"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write a comment…"
          maxLength={1000}
        />
        <button
          type="submit"
          className="btn btn-primary btn-sm"
          disabled={submitting || !body.trim()}
          style={{ flexShrink: 0 }}
        >
          {submitting ? '…' : 'Post'}
        </button>
      </form>
    </div>
  );
}
