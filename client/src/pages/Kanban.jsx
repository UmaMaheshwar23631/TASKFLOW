import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import TaskModal from '../components/TaskModal';

const COLUMNS = [
  { key: 'todo',        label: 'To do',       color: '#6b7280' },
  { key: 'in-progress', label: 'In progress',  color: '#f59e0b' },
  { key: 'done',        label: 'Done',         color: '#22c55e' },
];

const PriorityDot = ({ priority }) => {
  const colors = { high: '#ef4444', medium: '#3b82f6', low: '#9ca3af' };
  return (
    <span style={{
      display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
      background: colors[priority], flexShrink: 0,
    }} title={priority} />
  );
};

export default function Kanban() {
  const { addToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingTask, setEditingTask] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [dragging, setDragging] = useState(null); // { taskId, fromStatus }
  const [dragOver, setDragOver] = useState(null); // column key

  useEffect(() => {
    api.get('/tasks')
      .then((r) => setTasks(r.data.tasks))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = (saved) => {
    setTasks((prev) => {
      const exists = prev.find((t) => t._id === saved._id);
      return exists ? prev.map((t) => t._id === saved._id ? saved : t) : [saved, ...prev];
    });
  };

  // ── Drag handlers ──
  const onDragStart = (e, task) => {
    setDragging({ taskId: task._id, fromStatus: task.status });
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e, colKey) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOver(colKey);
  };

  const onDrop = async (e, colKey) => {
    e.preventDefault();
    setDragOver(null);
    if (!dragging || dragging.fromStatus === colKey) { setDragging(null); return; }

    const taskId = dragging.taskId;
    setDragging(null);

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => t._id === taskId ? { ...t, status: colKey } : t)
    );

    try {
      const res = await api.patch(`/tasks/${taskId}`, { status: colKey });
      setTasks((prev) => prev.map((t) => t._id === taskId ? res.data.task : t));
      addToast(`Moved to "${COLUMNS.find(c => c.key === colKey)?.label}"`, 'success');
    } catch {
      // Roll back
      setTasks((prev) =>
        prev.map((t) => t._id === taskId ? { ...t, status: dragging.fromStatus } : t)
      );
      addToast('Failed to move task', 'error');
    }
  };

  const tasksByStatus = (status) => tasks.filter((t) => t.status === status);

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;

  return (
    <div className="page-container" style={{ maxWidth: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--gray-900)' }}>Kanban board</h2>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 2 }}>
            Drag tasks between columns to update their status.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditingTask(null); setShowModal(true); }}>
          + New task
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '1rem',
        alignItems: 'start',
      }}>
        {COLUMNS.map((col) => {
          const colTasks = tasksByStatus(col.key);
          const isOver = dragOver === col.key;
          return (
            <div
              key={col.key}
              onDragOver={(e) => onDragOver(e, col.key)}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => onDrop(e, col.key)}
              style={{
                background: isOver ? '#f0f4ff' : 'var(--gray-100)',
                border: `2px dashed ${isOver ? 'var(--primary)' : 'transparent'}`,
                borderRadius: 12,
                padding: '0.75rem',
                minHeight: 200,
                transition: 'background 0.15s, border-color 0.15s',
              }}
            >
              {/* Column header */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                marginBottom: '0.75rem', padding: '0 0.25rem',
              }}>
                <span style={{
                  width: 10, height: 10, borderRadius: '50%', background: col.color, flexShrink: 0,
                }} />
                <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-700)' }}>
                  {col.label}
                </span>
                <span style={{
                  marginLeft: 'auto',
                  background: 'var(--gray-200)', color: 'var(--gray-600)',
                  borderRadius: 99, padding: '1px 8px', fontSize: '0.75rem', fontWeight: 600,
                }}>
                  {colTasks.length}
                </span>
              </div>

              {/* Task cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {colTasks.length === 0 && (
                  <div style={{
                    textAlign: 'center', padding: '1.5rem 0.5rem',
                    fontSize: '0.8rem', color: 'var(--gray-400)', fontStyle: 'italic',
                  }}>
                    {isOver ? 'Drop here' : 'No tasks'}
                  </div>
                )}
                {colTasks.map((task) => {
                  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
                  return (
                    <div
                      key={task._id}
                      draggable
                      onDragStart={(e) => onDragStart(e, task)}
                      onClick={() => { setEditingTask(task); setShowModal(true); }}
                      style={{
                        background: '#fff',
                        border: `1px solid ${isOverdue ? 'var(--danger)' : 'var(--gray-200)'}`,
                        borderRadius: 8,
                        padding: '0.75rem',
                        cursor: 'grab',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
                        transition: 'box-shadow 0.15s, opacity 0.15s',
                        opacity: dragging?.taskId === task._id ? 0.5 : 1,
                        userSelect: 'none',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.07)'}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 6 }}>
                        <PriorityDot priority={task.priority} />
                        <span style={{
                          fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-900)',
                          lineHeight: 1.4,
                          textDecoration: task.status === 'done' ? 'line-through' : 'none',
                        }}>
                          {task.title}
                        </span>
                      </div>
                      {task.description && (
                        <p style={{
                          fontSize: '0.78rem', color: 'var(--gray-500)',
                          margin: '0 0 6px', overflow: 'hidden',
                          display: '-webkit-box', WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}>
                          {task.description}
                        </p>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                        {task.assignee ? (
                          <span style={{
                            fontSize: '0.75rem', color: 'var(--gray-500)',
                            background: 'var(--gray-100)', padding: '2px 7px', borderRadius: 99,
                          }}>
                            👤 {task.assignee.name.split(' ')[0]}
                          </span>
                        ) : <span />}
                        {task.dueDate && (
                          <span style={{
                            fontSize: '0.72rem',
                            color: isOverdue ? 'var(--danger)' : 'var(--gray-400)',
                            fontWeight: isOverdue ? 600 : 400,
                          }}>
                            {isOverdue ? '⚠️ ' : ''}
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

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
