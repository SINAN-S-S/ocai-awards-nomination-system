import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  return (
    <div className="admin-shell">
      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="brand-logo">
            <span className="brand-mark">O</span>
            <div>
              <div style={{ fontSize: '0.98rem' }}>OCAI Admin</div>
              <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.6)' }}>
                Awards 2026
              </div>
            </div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            &times;
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/admin/nominations"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            Nomination Management
          </NavLink>
          <NavLink
            to="/admin/awards"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            Award Management
          </NavLink>
          <NavLink
            to="/admin/users"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            User Management
          </NavLink>
        </nav>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '1rem' }}>
          <NavLink
            to="/"
            className="sidebar-link"
            onClick={() => setSidebarOpen(false)}
          >
            View Public Portal
          </NavLink>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="btn btn-outline btn-sm mobile-menu-btn"
              style={{ color: 'var(--navy-900)', borderColor: 'var(--border-color)' }}
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              Menu
            </button>
            <strong className="admin-topbar-title">OCAI Awards 2026 Admin</strong>
          </div>

          <div className="admin-topbar-right">
            <div className="admin-user-meta">
              <div style={{ fontWeight: 600 }}>{user?.name}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>{user?.email}</div>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

