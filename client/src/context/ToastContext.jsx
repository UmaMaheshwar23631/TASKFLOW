import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

let _id = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = ++_id;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be inside ToastProvider');
  return ctx;
};

const icons = {
  success: '✅',
  error: '❌',
  info: 'ℹ️',
  warning: '⚠️',
};

const colors = {
  success: { bg: '#dcfce7', border: '#86efac', text: '#166534' },
  error:   { bg: '#fee2e2', border: '#fca5a5', text: '#991b1b' },
  info:    { bg: '#dbeafe', border: '#93c5fd', text: '#1e40af' },
  warning: { bg: '#fef3c7', border: '#fcd34d', text: '#92400e' },
};

const ToastContainer = ({ toasts, onRemove }) => (
  <div style={{
    position: 'fixed',
    bottom: '1.5rem',
    right: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    zIndex: 9999,
    pointerEvents: 'none',
  }}>
    {toasts.map((t) => {
      const c = colors[t.type] || colors.info;
      return (
        <div
          key={t.id}
          onClick={() => onRemove(t.id)}
          style={{
            background: c.bg,
            border: `1px solid ${c.border}`,
            color: c.text,
            padding: '0.65rem 1rem',
            borderRadius: 8,
            fontSize: '0.875rem',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            pointerEvents: 'all',
            cursor: 'pointer',
            minWidth: 220,
            maxWidth: 360,
            animation: 'slideIn 0.2s ease',
          }}
        >
          <span>{icons[t.type]}</span>
          <span style={{ flex: 1 }}>{t.message}</span>
          <span style={{ opacity: 0.5, fontSize: '1rem' }}>×</span>
        </div>
      );
    })}
    <style>{`@keyframes slideIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }`}</style>
  </div>
);
