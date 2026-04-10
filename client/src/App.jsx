import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Kanban from './pages/Kanban';
import Profile from './pages/Profile';

const AppLayout = ({ children }) => (
  <div className="app-layout">
    <Navbar />
    <main>{children}</main>
  </div>
);

const Protected = ({ children }) => (
  <ProtectedRoute>
    <AppLayout>{children}</AppLayout>
  </ProtectedRoute>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login"     element={<Login />} />
            <Route path="/register"  element={<Register />} />
            <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
            <Route path="/tasks"     element={<Protected><Tasks /></Protected>} />
            <Route path="/kanban"    element={<Protected><Kanban /></Protected>} />
            <Route path="/profile"   element={<Protected><Profile /></Protected>} />
            <Route path="/"          element={<Navigate to="/dashboard" replace />} />
            <Route path="*"          element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
