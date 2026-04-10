import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import TaskModal from '../components/TaskModal';
import { useAuth } from '../context/AuthContext';

const StatusBadge = ({ status }) => (
  <span className={`badge badge-${status}`}>
    {status === 'in-progress' ? 'In progress' : status.charAt(0).toUpperCase() + status.slice(1)}
  </span>
);

const PriorityBadge = ({ priority }) => (
  <span className={`badge badge-${priority}`}>{priority}</span>
);

export default function Tasks() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus !== 'all') params.status = filterStatus;
      if (filterPriority !== 'all') params.priority = filterPriority;
      const res = await api.get('/tasks', { params });
      setTasks(res.data.tasks);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterPriority]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleSave = (savedTask) => {
    setTasks((prev) => {
      const exists = prev.find((t) => t._id === savedTask._id);
      return exists
        ? prev.map((t) => (t._id === savedTask._id ? savedTask : t))
        : [savedTask, ...prev];
    });
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    setDeletingId(taskId);
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    } catch (err) {
      addToast('Failed to delete task', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusToggle = async (task) => {
    const nextStatus = task.status === 'todo'
      ? 'in-progress'
      : task.status === 'in-progress'
      ? 'done'
      : 'todo';
    try {
      const res = await api.patch(`/tasks/${task._id}`, { status: nextStatus });
      handleSave(res.data.task);
    } catch (err) {
      console.error(err);
    }
  };

  const openCreate = () => { setEditingTask(null); setShowModal(true); };
  const openEdit = (task) => { setEditingTask(task); setShowModal(true); };

  const isOwner = (task) => task.owner?._id === user?._id || task.owner === user?._id;

  const filteredTasks = tasks.filter((t) => {
    if (!search) return true;
    return (
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.description?.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--gray-900)' }}>Tasks</h2>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>
            {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          + New task
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <input
          type="text"
          className="form-input"
          style={{ maxWidth: 220 }}
          placeholder="Search tasks…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-select"
          style={{ width: 'auto' }}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="todo">To do</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <select
          className="form-select"
          style={{ width: 'auto' }}
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
        >
          <option value="all">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        {(filterStatus !== 'all' || filterPriority !== 'all' || search) && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => { setFilterStatus('all'); setFilterPriority('all'); setSearch(''); }}
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Task list */}
      {loading ? (
        <div className="page-loading"><div className="spinner" /></div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty-state">
          <h3>{search ? 'No tasks match your search' : 'No tasks yet'}</h3>
          {!search && (
            <p style={{ marginBottom: '1rem' }}>Create your first task to get started.</p>
          )}
          {!search && (
            <button className="btn btn-primary btn-sm" onClick={openCreate}>
              + New task
            </button>
          )}
        </div>
      ) : (
        <div className="task-list">
          {filteredTasks.map((task) => {
            const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
            return (
              <div
                key={task._id}
                className={`task-item ${task.status}`}
                style={isOverdue ? { borderLeft: '3px solid var(--danger)' } : {}}
              >
                {/* Quick status toggle */}
                <button
                  title="Cycle status"
                  onClick={() => handleStatusToggle(task)}
                  style={{
                    width: 22, height: 22, borderRadius: '50%', border: '2px solid',
                    borderColor: task.status === 'done' ? 'var(--success)' : 'var(--gray-300)',
                    background: task.status === 'done' ? 'var(--success)' : 'transparent',
                    cursor: 'pointer', flexShrink: 0, marginTop: 2,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontSize: 12,
                  }}
                >
                  {task.status === 'done' ? '✓' : ''}
                </button>

                <div className="task-body" onClick={() => openEdit(task)} style={{ cursor: 'pointer' }}>
                  <div className="task-title">{task.title}</div>
                  {task.description && (
                    <div className="task-desc">{task.description}</div>
                  )}
                  <div className="task-meta">
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                    {task.assignee && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>
                        👤 {task.assignee.name}
                      </span>
                    )}
                    {task.dueDate && (
                      <span style={{
                        fontSize: '0.8rem',
                        color: isOverdue ? 'var(--danger)' : 'var(--gray-400)',
                        fontWeight: isOverdue ? 600 : 400,
                      }}>
                        {isOverdue ? '⚠️ ' : '📅 '}
                        {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                    <span style={{ fontSize: '0.78rem', color: 'var(--gray-300)' }}>
                      by {task.owner?.name}
                    </span>
                  </div>
                </div>

                {isOwner(task) && (
                  <div className="task-actions">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => openEdit(task)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(task._id)}
                      disabled={deletingId === task._id}
                    >
                      {deletingId === task._id ? '…' : 'Delete'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <TaskModal
          task={editingTask}
          onClose={() => { setShowModal(false); setEditingTask(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
