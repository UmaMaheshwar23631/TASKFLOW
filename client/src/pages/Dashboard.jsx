import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const StatusBadge = ({ status }) => (
  <span className={`badge badge-${status}`}>
    {status === 'in-progress' ? 'In progress' : status.charAt(0).toUpperCase() + status.slice(1)}
  </span>
);

const PriorityBadge = ({ priority }) => (
  <span className={`badge badge-${priority}`}>{priority}</span>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tasks')
      .then((res) => setTasks(res.data.tasks))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    inProgress: tasks.filter((t) => t.status === 'in-progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  };

  const recentTasks = tasks.slice(0, 5);
  const overdue = tasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done'
  );

  if (loading) {
    return <div className="page-loading"><div className="spinner" /></div>;
  }

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.75rem' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--gray-900)' }}>
          Welcome back, {user?.name.split(' ')[0]} 👋
        </h2>
        <p style={{ color: 'var(--gray-500)', marginTop: '4px' }}>
          Here's an overview of your tasks.
        </p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total tasks</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-card todo">
          <div className="stat-label">To do</div>
          <div className="stat-value">{stats.todo}</div>
        </div>
        <div className="stat-card in-progress">
          <div className="stat-label">In progress</div>
          <div className="stat-value">{stats.inProgress}</div>
        </div>
        <div className="stat-card done">
          <div className="stat-label">Done</div>
          <div className="stat-value">{stats.done}</div>
        </div>
      </div>

      {/* Overdue alert */}
      {overdue.length > 0 && (
        <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
          ⚠️ You have {overdue.length} overdue task{overdue.length > 1 ? 's' : ''}.{' '}
          <Link to="/tasks?status=overdue">View them →</Link>
        </div>
      )}

      {/* Recent tasks */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent tasks</h3>
          <Link to="/tasks" className="btn btn-secondary btn-sm">View all</Link>
        </div>

        {recentTasks.length === 0 ? (
          <div className="empty-state">
            <h3>No tasks yet</h3>
            <p style={{ marginBottom: '1rem' }}>Get started by creating your first task.</p>
            <Link to="/tasks" className="btn btn-primary btn-sm">Create a task</Link>
          </div>
        ) : (
          <div className="task-list">
            {recentTasks.map((task) => (
              <div key={task._id} className={`task-item ${task.status}`}>
                <div className="task-body">
                  <div className="task-title">{task.title}</div>
                  {task.description && (
                    <div className="task-desc">{task.description}</div>
                  )}
                  <div className="task-meta">
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                    {task.assignee && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>
                        → {task.assignee.name}
                      </span>
                    )}
                    {task.dueDate && (
                      <span style={{
                        fontSize: '0.8rem',
                        color: new Date(task.dueDate) < new Date() && task.status !== 'done'
                          ? 'var(--danger)' : 'var(--gray-400)'
                      }}>
                        Due {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Progress bar */}
      {stats.total > 0 && (
        <div className="card" style={{ marginTop: '1.25rem' }}>
          <div className="card-header" style={{ marginBottom: '0.75rem' }}>
            <h3 className="card-title">Overall progress</h3>
            <span style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
              {Math.round((stats.done / stats.total) * 100)}% complete
            </span>
          </div>
          <div style={{
            background: 'var(--gray-100)', borderRadius: 99, height: 10, overflow: 'hidden'
          }}>
            <div style={{
              width: `${(stats.done / stats.total) * 100}%`,
              height: '100%',
              background: 'var(--success)',
              borderRadius: 99,
              transition: 'width 0.5s ease',
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '0.8rem', color: 'var(--gray-400)' }}>
            <span>{stats.done} done</span>
            <span>{stats.total - stats.done} remaining</span>
          </div>
        </div>
      )}
    </div>
  );
}
