import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';
import DashboardSidebar from '../../components/DashboardSidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recentJobs, setRecentJobs] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appRes, jobRes] = await Promise.all([
          API.get('/applications/my-applications'),
          API.get('/jobs/featured'),
        ]);
        setApplications(appRes.data.applications || []);
        setRecentJobs(jobRes.data.jobs?.slice(0, 4) || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statusCounts = {
    total: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    shortlisted: applications.filter(a => a.status === 'shortlisted').length,
    selected: applications.filter(a => a.status === 'selected').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  };

  return (
    <div className="dashboard-layout">
      <DashboardSidebar />
      <div className="dashboard-content">
        {/* Welcome Header */}
        <div className="mb-4">
          <h4 className="fw-bold mb-1">Welcome back, {user?.name?.split(' ')[0]}! 👋</h4>
          <p className="text-muted">Here's an overview of your job search activity</p>
        </div>

        {/* Profile Completion Warning */}
        {!user?.bio && (
          <div className="alert alert-info d-flex align-items-center gap-3 mb-4">
            <i className="bi bi-info-circle-fill fs-5"></i>
            <div>
              <strong>Complete your profile</strong> to increase your chances of getting noticed by recruiters.{' '}
              <Link to="/student/profile" className="alert-link">Update Profile →</Link>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="row g-4 mb-4">
          {[
            { label: 'Total Applications', value: statusCounts.total, icon: 'bi-send-fill', color: '#2563eb', bg: '#eff6ff' },
            { label: 'Pending', value: statusCounts.pending, icon: 'bi-hourglass-split', color: '#6b7280', bg: '#f9fafb' },
            { label: 'Shortlisted', value: statusCounts.shortlisted, icon: 'bi-star-fill', color: '#0ea5e9', bg: '#f0f9ff' },
            { label: 'Selected', value: statusCounts.selected, icon: 'bi-check-circle-fill', color: '#10b981', bg: '#ecfdf5' },
          ].map((stat, i) => (
            <div className="col-sm-6 col-xl-3" key={i}>
              <div className="stat-card">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p className="text-muted small mb-1">{stat.label}</p>
                    <h3 className="fw-bold mb-0">{loading ? '—' : stat.value}</h3>
                  </div>
                  <div className="stat-card-icon" style={{ background: stat.bg, color: stat.color }}>
                    <i className={`bi ${stat.icon}`}></i>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="row g-4">
          {/* Recent Applications */}
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white border-0 d-flex justify-content-between align-items-center pt-4 px-4">
                <h6 className="fw-bold mb-0"><i className="bi bi-clock-history me-2 text-primary"></i>Recent Applications</h6>
                <Link to="/student/applications" className="btn btn-sm btn-outline-primary">View All</Link>
              </div>
              <div className="card-body px-4 pb-4">
                {loading ? (
                  <LoadingSpinner text="Loading..." />
                ) : applications.length === 0 ? (
                  <div className="text-center py-4">
                    <i className="bi bi-inbox text-muted" style={{ fontSize: '2.5rem' }}></i>
                    <p className="text-muted mt-2 mb-3">No applications yet</p>
                    <Link to="/jobs" className="btn btn-primary btn-sm">Browse Jobs</Link>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th>Job</th>
                          <th>Company</th>
                          <th>Status</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {applications.slice(0, 5).map((app) => (
                          <tr key={app._id}>
                            <td>
                              <div className="fw-semibold small">{app.job?.title}</div>
                              <span className={`badge ${app.job?.type === 'job' ? 'bg-primary' : 'bg-success'} bg-opacity-10 ${app.job?.type === 'job' ? 'text-primary' : 'text-success'} small`}>
                                {app.job?.type}
                              </span>
                            </td>
                            <td className="text-muted small">{app.job?.recruiter?.companyName || '—'}</td>
                            <td><StatusBadge status={app.status} /></td>
                            <td className="text-muted small">{new Date(app.createdAt).toLocaleDateString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions + Recent Jobs */}
          <div className="col-lg-5">
            {/* Quick Actions */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body p-4">
                <h6 className="fw-bold mb-3"><i className="bi bi-lightning-fill me-2 text-warning"></i>Quick Actions</h6>
                <div className="d-grid gap-2">
                  <Link to="/jobs" className="btn btn-primary">
                    <i className="bi bi-briefcase me-2"></i>Browse Jobs
                  </Link>
                  <Link to="/internships" className="btn btn-success">
                    <i className="bi bi-mortarboard me-2"></i>Browse Internships
                  </Link>
                  <Link to="/student/profile" className="btn btn-outline-primary">
                    <i className="bi bi-person-circle me-2"></i>Edit Profile
                  </Link>
                  <Link to="/student/applications" className="btn btn-outline-secondary">
                    <i className="bi bi-file-text me-2"></i>My Applications
                  </Link>
                </div>
              </div>
            </div>

            {/* Profile Completeness */}
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h6 className="fw-bold mb-3"><i className="bi bi-person-check me-2 text-primary"></i>Profile Completeness</h6>
                {(() => {
                  const fields = ['bio', 'phone', 'location', 'skills', 'resumeLink'];
                  const filled = fields.filter(f => {
                    if (Array.isArray(user?.[f])) return user[f].length > 0;
                    return !!user?.[f];
                  }).length;
                  const pct = Math.round((filled / fields.length) * 100);
                  return (
                    <>
                      <div className="d-flex justify-content-between mb-1 small">
                        <span className="text-muted">Profile strength</span>
                        <span className="fw-bold text-primary">{pct}%</span>
                      </div>
                      <div className="progress mb-3" style={{ height: '8px', borderRadius: '4px' }}>
                        <div
                          className="progress-bar bg-primary"
                          style={{ width: `${pct}%`, borderRadius: '4px' }}
                        ></div>
                      </div>
                      <p className="text-muted small mb-2">
                        {pct < 100 ? 'Complete your profile to attract more recruiters!' : 'Great! Your profile is complete.'}
                      </p>
                      <Link to="/student/profile" className="btn btn-sm btn-outline-primary">
                        <i className="bi bi-pencil me-1"></i>Update Profile
                      </Link>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
