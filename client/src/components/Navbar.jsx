import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const navLink = ({ isActive }) =>
    `btn btn-ghost btn-sm${isActive ? ' btn-secondary' : ''}`;

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">✅ TaskFlow</Link>
      <div className="navbar-right">
        <NavLink to="/dashboard" className={navLink}>Dashboard</NavLink>
        <NavLink to="/tasks"     className={navLink}>Tasks</NavLink>
        <NavLink to="/kanban"    className={navLink}>Kanban</NavLink>
        {user && (
          <>
            <NavLink to="/profile" className={navLink}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 26, height: 26, borderRadius: '50%',
                background: 'var(--primary-light)', color: 'var(--primary)',
                fontWeight: 700, fontSize: '0.8rem',
              }}>
                {user.name.charAt(0).toUpperCase()}
              </span>
            </NavLink>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}
