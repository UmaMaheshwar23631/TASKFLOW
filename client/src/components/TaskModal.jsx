import { useState, useEffect } from 'react';
import api from '../api/axios';
import CommentsPanel from './CommentsPanel';
import { useToast } from '../context/ToastContext';

const EMPTY_FORM = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
  assignee: '',
};

export default function TaskModal({ task, onClose, onSave }) {
  const { addToast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('details'); // 'details' | 'comments'

  useEffect(() => {
    api.get('/users').then((res) => setUsers(res.data.users)).catch(() => {});
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'todo',
        priority: task.priority || 'medium',
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
        assignee: task.assignee?._id || '',
      });
    }
  }, [task]);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) { setError('Title is required.'); return; }
    setLoading(true);
    try {
      const payload = { ...form, assignee: form.assignee || null, dueDate: form.dueDate || null };
      const res = task
        ? await api.patch(`/tasks/${task._id}`, payload)
        : await api.post('/tasks', payload);
      onSave(res.data.task);
      addToast(task ? 'Task updated' : 'Task created', 'success');
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save task.');
    } finally {
      setLoading(false);
    }
  };

  const tabStyle = (active) => ({
    padding: '0.4rem 1rem',
    fontSize: '0.875rem',
    fontWeight: active ? 600 : 400,
    color: active ? 'var(--primary)' : 'var(--gray-500)',
    background: 'none',
    border: 'none',
    borderBottom: active ? '2px solid var(--primary)' : '2px solid transparent',
    cursor: 'pointer',
    transition: 'color 0.15s',
  });

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <h3 className="modal-title">{task ? 'Edit task' : 'New task'}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        {task && (
          <div style={{ display: 'flex', borderBottom: '1px solid var(--gray-200)', marginBottom: '1.25rem', gap: 4 }}>
            <button style={tabStyle(tab === 'details')} onClick={() => setTab('details')}>Details</button>
            <button style={tabStyle(tab === 'comments')} onClick={() => setTab('comments')}>Comments</button>
          </div>
        )}

        {tab === 'details' && (
          <>
            {error && <div className="alert alert-error">{error}</div>}
            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input name="title" className="form-input" value={form.title}
                  onChange={handleChange} placeholder="What needs to be done?" autoFocus required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea name="description" className="form-textarea" value={form.description}
                  onChange={handleChange} placeholder="Optional details…" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select name="status" className="form-select" value={form.status} onChange={handleChange}>
                    <option value="todo">To do</option>
                    <option value="in-progress">In progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select name="priority" className="form-select" value={form.priority} onChange={handleChange}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Due date</label>
                  <input name="dueDate" type="date" className="form-input"
                    value={form.dueDate} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Assign to</label>
                  <select name="assignee" className="form-select" value={form.assignee} onChange={handleChange}>
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Saving…' : task ? 'Save changes' : 'Create task'}
                </button>
              </div>
            </form>
          </>
        )}

        {tab === 'comments' && task && (
          <CommentsPanel taskId={task._id} />
        )}
      </div>
    </div>
  );
}
