import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Briefcase, ChevronLeft, ChevronRight, LogOut } from 'lucide-react';

const MASTERS = [{ to: '/services', label: 'Services', Icon: Briefcase }];

export function Sidebar({ user, onLogout }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-top">
        {!collapsed && (
          <div className="sidebar-brand">
            <h2>Eeendsol Admin</h2>
            <span>{user?.phone_number}</span>
          </div>
        )}
        <button
          type="button"
          className="collapse-btn"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand menu' : 'Collapse menu'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {!collapsed && <div className="sidebar-section">Masters</div>}

      <nav className="sidebar-nav">
        {MASTERS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={label}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        className="logout-btn"
        onClick={onLogout}
        title="Logout"
      >
        <LogOut size={16} />
        {!collapsed && <span>Logout</span>}
      </button>
    </aside>
  );
}
