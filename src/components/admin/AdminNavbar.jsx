import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const AdminNavbar = ({ toggleMobileSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/admin/students')) return 'Student Management';
    if (path.includes('/admin/recruiters')) return 'Recruiter Management';
    if (path.includes('/admin/jobs')) return 'Job Postings Management';
    if (path.includes('/admin/internships')) return 'Internship Postings Management';
    if (path.includes('/admin/applications')) return 'Applications Management';
    if (path.includes('/admin/settings')) return 'System Settings';
    return 'Admin Dashboard Overview';
  };

  return (
    <header
      className="admin-navbar bg-white border-bottom sticky-top d-flex align-items-center justify-content-between px-3 px-lg-4"
      style={{ height: '64px', zIndex: 1020 }}
    >
      {/* Left section: mobile toggle + Page title */}
      <div className="d-flex align-items-center gap-3">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm d-lg-none"
          onClick={toggleMobileSidebar}
          aria-label="Toggle navigation"
        >
          <i className="bi bi-list fs-5"></i>
        </button>
        <div>
          <h5 className="fw-bold mb-0 text-dark fs-6 fs-md-5">{getPageTitle()}</h5>
          <small className="text-muted d-none d-sm-inline" style={{ fontSize: '0.75rem' }}>
            CareerConnect Platform Control Center
          </small>
        </div>
      </div>

      {/* Right section: System health badge + User Profile info + Quick logout */}
      <div className="d-flex align-items-center gap-3">
        <div className="d-none d-md-flex align-items-center gap-2 px-2 py-1 rounded-pill bg-success bg-opacity-10 text-success small">
          <span
            className="rounded-circle bg-success"
            style={{ width: '8px', height: '8px', display: 'inline-block' }}
          ></span>
          <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>System Live</span>
        </div>

        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="btn btn-sm btn-outline-primary d-none d-sm-inline-flex align-items-center gap-1"
          style={{ fontSize: '0.8rem' }}
        >
          <i className="bi bi-eye"></i>
          <span>Portal</span>
        </a>

        {/* Profile chip */}
        <div className="d-flex align-items-center gap-2 ps-2 border-start">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center text-dark fw-bold"
            style={{
              width: '34px',
              height: '34px',
              background: '#f59e0b',
              fontSize: '0.85rem',
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="d-none d-sm-block text-start" style={{ lineHeight: 1.1 }}>
            <span className="d-block fw-semibold text-dark small">{user?.name?.split(' ')[0] || 'Admin'}</span>
            <span className="badge bg-primary bg-opacity-10 text-primary py-0" style={{ fontSize: '0.65rem' }}>
              Administrator
            </span>
          </div>
          <button
            onClick={handleLogout}
            title="Log out of Admin"
            className="btn btn-link text-muted p-1 hover-text-danger"
          >
            <i className="bi bi-box-arrow-right fs-5"></i>
          </button>
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
