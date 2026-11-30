import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const studentLinks = [
  { to: '/student/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/student/profile', icon: 'bi-person-circle', label: 'My Profile' },
  { to: '/student/applications', icon: 'bi-file-text', label: 'My Applications' },
  { to: '/jobs', icon: 'bi-briefcase', label: 'Browse Jobs' },
  { to: '/internships', icon: 'bi-mortarboard', label: 'Internships' },
];

const recruiterLinks = [
  { to: '/recruiter/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/recruiter/jobs', icon: 'bi-briefcase', label: 'Manage Jobs' },
  { to: '/recruiter/post-job', icon: 'bi-plus-circle', label: 'Post Job' },
  { to: '/recruiter/applications', icon: 'bi-people', label: 'Applications' },
];

const adminLinks = [
  { to: '/admin/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/jobs', icon: 'bi-briefcase', label: 'All Listings' },
];

const DashboardSidebar = () => {
  const { user, logout } = useAuth();

  const links =
    user?.role === 'recruiter'
      ? recruiterLinks
      : user?.role === 'admin'
      ? adminLinks
      : studentLinks;

  return (
    <div className="dashboard-sidebar d-flex flex-column">
      {/* Profile Section */}
      <div className="sidebar-profile text-center p-4 border-bottom border-secondary">
        <div className="avatar-lg mx-auto mb-3">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <h6 className="fw-bold text-white mb-0">{user?.name}</h6>
        <small className="text-warning text-capitalize">{user?.role}</small>
        {user?.role === 'recruiter' && user?.companyName && (
          <p className="text-muted small mt-1 mb-0">{user.companyName}</p>
        )}
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav flex-grow-1 p-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <i className={`bi ${link.icon}`}></i>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-top border-secondary">
        <button
          className="sidebar-link w-100 text-start border-0 bg-transparent text-danger"
          onClick={logout}
          style={{ cursor: 'pointer' }}
        >
          <i className="bi bi-box-arrow-right"></i>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default DashboardSidebar;
