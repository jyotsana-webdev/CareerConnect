import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/admin/dashboard', icon: 'bi-grid-1x2-fill', label: 'Overview' },
  { to: '/admin/students', icon: 'bi-mortarboard-fill', label: 'Students' },
  { to: '/admin/recruiters', icon: 'bi-building-fill', label: 'Recruiters' },
  { to: '/admin/jobs', icon: 'bi-briefcase-fill', label: 'Jobs' },
  { to: '/admin/internships', icon: 'bi-award-fill', label: 'Internships' },
  { to: '/admin/applications', icon: 'bi-file-earmark-text-fill', label: 'Applications' },
  { to: '/admin/settings', icon: 'bi-gear-fill', label: 'Settings' },
];

const AdminSidebar = ({ isMobileOpen, closeMobileSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="admin-sidebar-backdrop d-lg-none"
          onClick={closeMobileSidebar}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1040,
          }}
        />
      )}

      <aside
        className={`admin-sidebar ${isMobileOpen ? 'mobile-open' : ''}`}
        style={{
          width: '260px',
          minWidth: '260px',
          background: '#0f172a',
          color: '#e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          position: 'sticky',
          top: 0,
          zIndex: 1045,
          borderRight: '1px solid rgba(255,255,255,0.08)',
          transition: 'transform 0.3s ease-in-out',
        }}
      >
        {/* Brand Header */}
        <div className="p-3 border-bottom border-secondary border-opacity-25 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <div
              style={{
                width: '38px',
                height: '38px',
                background: '#f59e0b',
                color: '#0f172a',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                fontWeight: 'bold',
              }}
            >
              <i className="bi bi-shield-lock-fill"></i>
            </div>
            <div>
              <div className="fw-bold text-white lh-1 fs-6">
                Career<span className="text-warning">Connect</span>
              </div>
              <span
                className="badge bg-primary bg-opacity-25 text-primary text-uppercase px-1 py-0"
                style={{ fontSize: '0.65rem', letterSpacing: '0.05em' }}
              >
                Admin Panel
              </span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-link text-muted d-lg-none p-0"
            onClick={closeMobileSidebar}
            aria-label="Close sidebar"
          >
            <i className="bi bi-x-lg fs-5"></i>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-grow-1 p-3 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
          <div className="text-uppercase text-secondary fw-semibold small px-2 mb-2" style={{ fontSize: '0.72rem', letterSpacing: '0.08em' }}>
            Main Navigation
          </div>
          <div className="d-flex flex-column gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/admin/dashboard'}
                onClick={closeMobileSidebar}
                className={({ isActive }) =>
                  `d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none transition-all ${
                    isActive
                      ? 'bg-primary text-white fw-semibold shadow-sm'
                      : 'text-light text-opacity-75 hover-bg-navy'
                  }`
                }
                style={{ fontSize: '0.9rem' }}
              >
                <i className={`bi ${item.icon} fs-5`}></i>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>

          <div className="text-uppercase text-secondary fw-semibold small px-2 mt-4 mb-2" style={{ fontSize: '0.72rem', letterSpacing: '0.08em' }}>
            Portal Shortcuts
          </div>
          <div className="d-flex flex-column gap-1">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none text-light text-opacity-75 hover-bg-navy"
              style={{ fontSize: '0.9rem' }}
            >
              <i className="bi bi-box-arrow-up-right fs-6"></i>
              <span>Live Website</span>
            </a>
          </div>
        </nav>

        {/* Admin User Profile & Logout Footer */}
        <div className="p-3 border-top border-secondary border-opacity-25" style={{ background: '#090f1d' }}>
          <div className="d-flex align-items-center gap-2 mb-2">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center text-dark fw-bold"
              style={{
                width: '36px',
                height: '36px',
                background: '#f59e0b',
                fontSize: '0.9rem',
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="overflow-hidden" style={{ lineHeight: 1.2 }}>
              <div className="fw-semibold text-white text-truncate small">{user?.name || 'Administrator'}</div>
              <small className="text-muted text-truncate d-block" style={{ fontSize: '0.75rem' }}>
                {user?.email || 'admin@careerconnect.com'}
              </small>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-outline-danger btn-sm w-100 d-flex align-items-center justify-content-center gap-2 py-1 mt-2"
          >
            <i className="bi bi-box-arrow-right"></i>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
