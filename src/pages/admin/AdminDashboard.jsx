import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../utils/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchDashboardData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const [statsRes, actRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/activity'),
      ]);

      if (statsRes.data?.success) setStats(statsRes.data.stats);
      if (actRes.data?.success) setActivity(actRes.data.activity);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
      setError(
        err.response?.data?.message ||
          'Failed to load dashboard statistics. Please ensure the backend is running and you are logged in as admin.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="py-5 text-center">
        <LoadingSpinner text="Loading Live Platform Statistics..." />
      </div>
    );
  }

  // Calculate percentage ratios
  const totalPostings = (stats?.totalJobs || 0) + (stats?.totalInternships || 0);
  const jobPercent = totalPostings > 0 ? Math.round(((stats?.totalJobs || 0) / totalPostings) * 100) : 50;
  const internPercent = 100 - jobPercent;

  const totalApps = stats?.totalApplications || 0;
  const pendingApps = stats?.applicationsByStatus?.pending || 0;
  const shortlistedApps = stats?.applicationsByStatus?.shortlisted || 0;
  const selectedApps = stats?.applicationsByStatus?.selected || 0;
  const rejectedApps = stats?.applicationsByStatus?.rejected || 0;

  return (
    <div className="admin-dashboard-view">
      {/* Page Title & Refresh */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold text-dark mb-1">Platform Overview</h4>
          <p className="text-muted small mb-0">
            Real-time analytics and data summary connected directly to MongoDB
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <button
            onClick={() => fetchDashboardData(true)}
            className="btn btn-outline-primary btn-sm d-flex align-items-center gap-2"
            disabled={refreshing}
          >
            <i className={`bi bi-arrow-clockwise ${refreshing ? 'spin' : ''}`}></i>
            <span>{refreshing ? 'Updating...' : 'Refresh Stats'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <div>{error}</div>
        </div>
      )}

      {/* Primary Metric Cards */}
      <div className="row g-3 mb-4">
        {/* Total Students */}
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-semibold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                  Registered Students
                </span>
                <h2 className="fw-bold text-dark mt-2 mb-1">{stats?.totalStudents ?? 0}</h2>
                <div className="small text-muted">
                  <i className="bi bi-check2-circle text-success me-1"></i>
                  Verified student accounts
                </div>
              </div>
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{ width: '48px', height: '48px', background: '#eff6ff', color: '#2563eb', fontSize: '1.4rem' }}
              >
                <i className="bi bi-mortarboard-fill"></i>
              </div>
            </div>
            <div className="mt-3 pt-2 border-top">
              <Link to="/admin/students" className="small text-primary fw-semibold text-decoration-none d-flex align-items-center justify-content-between">
                <span>Manage Students</span>
                <i className="bi bi-arrow-right"></i>
              </Link>
            </div>
          </div>
        </div>

        {/* Total Recruiters */}
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-semibold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                  Company Recruiters
                </span>
                <h2 className="fw-bold text-dark mt-2 mb-1">{stats?.totalRecruiters ?? 0}</h2>
                <div className="small text-muted">
                  <i className="bi bi-building text-primary me-1"></i>
                  Active hiring partners
                </div>
              </div>
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{ width: '48px', height: '48px', background: '#f5f3ff', color: '#7c3aed', fontSize: '1.4rem' }}
              >
                <i className="bi bi-building-fill"></i>
              </div>
            </div>
            <div className="mt-3 pt-2 border-top">
              <Link to="/admin/recruiters" className="small text-primary fw-semibold text-decoration-none d-flex align-items-center justify-content-between">
                <span>Manage Recruiters</span>
                <i className="bi bi-arrow-right"></i>
              </Link>
            </div>
          </div>
        </div>

        {/* Total Jobs */}
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-semibold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                  Job Postings
                </span>
                <h2 className="fw-bold text-dark mt-2 mb-1">{stats?.totalJobs ?? 0}</h2>
                <div className="small text-muted">
                  <span className="badge bg-success bg-opacity-10 text-success me-1">
                    {stats?.activeJobs ?? 0} Active
                  </span>
                  live on platform
                </div>
              </div>
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{ width: '48px', height: '48px', background: '#ecfdf5', color: '#059669', fontSize: '1.4rem' }}
              >
                <i className="bi bi-briefcase-fill"></i>
              </div>
            </div>
            <div className="mt-3 pt-2 border-top">
              <Link to="/admin/jobs" className="small text-primary fw-semibold text-decoration-none d-flex align-items-center justify-content-between">
                <span>Manage Jobs</span>
                <i className="bi bi-arrow-right"></i>
              </Link>
            </div>
          </div>
        </div>

        {/* Total Internships */}
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-semibold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                  Internships
                </span>
                <h2 className="fw-bold text-dark mt-2 mb-1">{stats?.totalInternships ?? 0}</h2>
                <div className="small text-muted">
                  <span className="badge bg-warning bg-opacity-10 text-warning text-dark me-1">
                    {stats?.activeInternships ?? 0} Active
                  </span>
                  intern opportunities
                </div>
              </div>
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{ width: '48px', height: '48px', background: '#fffbeb', color: '#d97706', fontSize: '1.4rem' }}
              >
                <i className="bi bi-award-fill"></i>
              </div>
            </div>
            <div className="mt-3 pt-2 border-top">
              <Link to="/admin/internships" className="small text-primary fw-semibold text-decoration-none d-flex align-items-center justify-content-between">
                <span>Manage Internships</span>
                <i className="bi bi-arrow-right"></i>
              </Link>
            </div>
          </div>
        </div>

        {/* Total Applications */}
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-semibold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                  Total Applications
                </span>
                <h2 className="fw-bold text-dark mt-2 mb-1">{stats?.totalApplications ?? 0}</h2>
                <div className="small text-muted">
                  <span className="badge bg-info bg-opacity-10 text-info text-dark me-1">
                    {pendingApps} Pending
                  </span>
                  awaiting review
                </div>
              </div>
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{ width: '48px', height: '48px', background: '#f0fdf4', color: '#16a34a', fontSize: '1.4rem' }}
              >
                <i className="bi bi-file-earmark-check-fill"></i>
              </div>
            </div>
            <div className="mt-3 pt-2 border-top">
              <Link to="/admin/applications" className="small text-primary fw-semibold text-decoration-none d-flex align-items-center justify-content-between">
                <span>Manage Applications</span>
                <i className="bi bi-arrow-right"></i>
              </Link>
            </div>
          </div>
        </div>

        {/* Active Users */}
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-semibold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                  Platform Users
                </span>
                <h2 className="fw-bold text-dark mt-2 mb-1">{stats?.totalUsers ?? 0}</h2>
                <div className="small text-muted">
                  <span className="badge bg-success bg-opacity-15 text-success me-1">
                    {stats?.activeUsers ?? 0} Active
                  </span>
                  registered accounts
                </div>
              </div>
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{ width: '48px', height: '48px', background: '#f8fafc', color: '#0f172a', fontSize: '1.4rem' }}
              >
                <i className="bi bi-people-fill"></i>
              </div>
            </div>
            <div className="mt-3 pt-2 border-top">
              <Link to="/admin/settings" className="small text-primary fw-semibold text-decoration-none d-flex align-items-center justify-content-between">
                <span>System Health & Info</span>
                <i className="bi bi-arrow-right"></i>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics & Distribution Section */}
      <div className="row g-4 mb-4">
        {/* Postings Breakdown (Jobs vs Internships) */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0 text-dark">
                <i className="bi bi-pie-chart-fill text-primary me-2"></i>
                Postings Distribution
              </h6>
              <span className="badge bg-light text-dark">{totalPostings} Total Opportunities</span>
            </div>

            <p className="text-muted small mb-3">
              Proportion of regular full-time jobs vs student internship opportunities posted in MongoDB.
            </p>

            {/* Visual Bar */}
            <div className="progress" style={{ height: '14px', borderRadius: '10px' }}>
              <div
                className="progress-bar bg-primary"
                role="progressbar"
                style={{ width: `${jobPercent}%` }}
                title={`Jobs: ${stats?.totalJobs || 0} (${jobPercent}%)`}
              ></div>
              <div
                className="progress-bar bg-warning"
                role="progressbar"
                style={{ width: `${internPercent}%` }}
                title={`Internships: ${stats?.totalInternships || 0} (${internPercent}%)`}
              ></div>
            </div>

            <div className="d-flex justify-content-between mt-3">
              <div className="d-flex align-items-center gap-2">
                <span className="rounded-circle bg-primary" style={{ width: '12px', height: '12px' }}></span>
                <span className="small text-dark fw-semibold">
                  Jobs: {stats?.totalJobs || 0} ({jobPercent}%)
                </span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="rounded-circle bg-warning" style={{ width: '12px', height: '12px' }}></span>
                <span className="small text-dark fw-semibold">
                  Internships: {stats?.totalInternships || 0} ({internPercent}%)
                </span>
              </div>
            </div>

            {/* Top Categories */}
            {stats?.topCategories && stats.topCategories.length > 0 && (
              <div className="mt-4 pt-3 border-top">
                <span className="small text-secondary fw-semibold d-block mb-2">
                  Top Industries / Categories:
                </span>
                <div className="d-flex flex-wrap gap-2">
                  {stats.topCategories.map((c, i) => (
                    <span key={i} className="badge bg-light text-secondary border px-2 py-1">
                      {c.category}: <strong>{c.count}</strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Application Funnel Status */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0 text-dark">
                <i className="bi bi-funnel-fill text-success me-2"></i>
                Applications by Status
              </h6>
              <span className="badge bg-light text-dark">{totalApps} Total Applications</span>
            </div>

            <div className="d-flex flex-column gap-3 mt-2">
              {/* Pending */}
              <div>
                <div className="d-flex justify-content-between small fw-semibold mb-1">
                  <span className="text-secondary"><i className="bi bi-hourglass-split me-1 text-warning"></i>Pending Review</span>
                  <span>{pendingApps} {totalApps > 0 && `(${Math.round((pendingApps / totalApps) * 100)}%)`}</span>
                </div>
                <div className="progress" style={{ height: '8px' }}>
                  <div
                    className="progress-bar bg-warning"
                    style={{ width: `${totalApps > 0 ? (pendingApps / totalApps) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              {/* Shortlisted */}
              <div>
                <div className="d-flex justify-content-between small fw-semibold mb-1">
                  <span className="text-secondary"><i className="bi bi-star-fill me-1 text-primary"></i>Shortlisted</span>
                  <span>{shortlistedApps} {totalApps > 0 && `(${Math.round((shortlistedApps / totalApps) * 100)}%)`}</span>
                </div>
                <div className="progress" style={{ height: '8px' }}>
                  <div
                    className="progress-bar bg-primary"
                    style={{ width: `${totalApps > 0 ? (shortlistedApps / totalApps) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              {/* Selected */}
              <div>
                <div className="d-flex justify-content-between small fw-semibold mb-1">
                  <span className="text-secondary"><i className="bi bi-check-circle-fill me-1 text-success"></i>Selected / Hired</span>
                  <span>{selectedApps} {totalApps > 0 && `(${Math.round((selectedApps / totalApps) * 100)}%)`}</span>
                </div>
                <div className="progress" style={{ height: '8px' }}>
                  <div
                    className="progress-bar bg-success"
                    style={{ width: `${totalApps > 0 ? (selectedApps / totalApps) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              {/* Rejected */}
              <div>
                <div className="d-flex justify-content-between small fw-semibold mb-1">
                  <span className="text-secondary"><i className="bi bi-x-circle-fill me-1 text-danger"></i>Rejected</span>
                  <span>{rejectedApps} {totalApps > 0 && `(${Math.round((rejectedApps / totalApps) * 100)}%)`}</span>
                </div>
                <div className="progress" style={{ height: '8px' }}>
                  <div
                    className="progress-bar bg-danger"
                    style={{ width: `${totalApps > 0 ? (rejectedApps / totalApps) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real Recent Activity Section */}
      <div className="row g-4 mb-4">
        {/* Recent Applications */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0 text-dark">
                <i className="bi bi-clock-history text-primary me-2"></i>
                Latest Applications
              </h6>
              <Link to="/admin/applications" className="small text-primary fw-semibold text-decoration-none">
                View All
              </Link>
            </div>

            {activity?.recentApplications?.length > 0 ? (
              <div className="d-flex flex-column gap-2">
                {activity.recentApplications.map((app) => (
                  <div
                    key={app._id}
                    className="p-2 px-3 rounded-3 border d-flex justify-content-between align-items-center bg-light bg-opacity-50"
                  >
                    <div>
                      <div className="fw-semibold text-dark small">
                        {app.applicant?.name || 'Applicant'} → {app.job?.title || 'Posting'}
                      </div>
                      <small className="text-muted" style={{ fontSize: '0.72rem' }}>
                        {app.recruiter?.companyName || 'Company'} • {new Date(app.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                    <span
                      className={`badge text-capitalize ${
                        app.status === 'selected'
                          ? 'bg-success'
                          : app.status === 'shortlisted'
                          ? 'bg-primary'
                          : app.status === 'rejected'
                          ? 'bg-danger'
                          : 'bg-warning text-dark'
                      }`}
                      style={{ fontSize: '0.7rem' }}
                    >
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted small py-3 mb-0 text-center">No recent applications submitted yet</p>
            )}
          </div>
        </div>

        {/* Recent Registered Users */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0 text-dark">
                <i className="bi bi-person-check-fill text-success me-2"></i>
                New Registrations
              </h6>
              <div className="d-flex gap-2">
                <Link to="/admin/students" className="small text-primary fw-semibold text-decoration-none">
                  Students
                </Link>
                <span className="text-muted">•</span>
                <Link to="/admin/recruiters" className="small text-primary fw-semibold text-decoration-none">
                  Recruiters
                </Link>
              </div>
            </div>

            <div className="d-flex flex-column gap-2">
              {activity?.recentStudents?.slice(0, 3).map((stu) => (
                <div
                  key={stu._id}
                  className="p-2 px-3 rounded-3 border d-flex justify-content-between align-items-center"
                >
                  <div className="d-flex align-items-center gap-2">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary fw-bold"
                      style={{ width: '30px', height: '30px', fontSize: '0.8rem' }}
                    >
                      {stu.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <div className="fw-semibold text-dark small">{stu.name}</div>
                      <small className="text-muted" style={{ fontSize: '0.72rem' }}>{stu.email}</small>
                    </div>
                  </div>
                  <span className="badge bg-info bg-opacity-10 text-info text-dark" style={{ fontSize: '0.7rem' }}>
                    Student
                  </span>
                </div>
              ))}

              {activity?.recentRecruiters?.slice(0, 2).map((rec) => (
                <div
                  key={rec._id}
                  className="p-2 px-3 rounded-3 border d-flex justify-content-between align-items-center"
                >
                  <div className="d-flex align-items-center gap-2">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center bg-warning bg-opacity-20 text-dark fw-bold"
                      style={{ width: '30px', height: '30px', fontSize: '0.8rem' }}
                    >
                      {rec.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <div className="fw-semibold text-dark small">{rec.name}</div>
                      <small className="text-muted" style={{ fontSize: '0.72rem' }}>{rec.companyName || rec.email}</small>
                    </div>
                  </div>
                  <span className="badge bg-warning bg-opacity-25 text-dark" style={{ fontSize: '0.7rem' }}>
                    Recruiter
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <h6 className="fw-bold mb-3 text-dark">
          <i className="bi bi-lightning-charge-fill text-warning me-2"></i>
          Admin Quick Shortcuts
        </h6>
        <div className="row g-2">
          <div className="col-6 col-md-4 col-lg-2">
            <Link to="/admin/students" className="btn btn-outline-primary w-100 py-3 text-center d-flex flex-column align-items-center gap-1 rounded-3">
              <i className="bi bi-mortarboard fs-4"></i>
              <span className="small fw-semibold">Students</span>
            </Link>
          </div>
          <div className="col-6 col-md-4 col-lg-2">
            <Link to="/admin/recruiters" className="btn btn-outline-primary w-100 py-3 text-center d-flex flex-column align-items-center gap-1 rounded-3">
              <i className="bi bi-building fs-4"></i>
              <span className="small fw-semibold">Recruiters</span>
            </Link>
          </div>
          <div className="col-6 col-md-4 col-lg-2">
            <Link to="/admin/jobs" className="btn btn-outline-primary w-100 py-3 text-center d-flex flex-column align-items-center gap-1 rounded-3">
              <i className="bi bi-briefcase fs-4"></i>
              <span className="small fw-semibold">Jobs</span>
            </Link>
          </div>
          <div className="col-6 col-md-4 col-lg-2">
            <Link to="/admin/internships" className="btn btn-outline-primary w-100 py-3 text-center d-flex flex-column align-items-center gap-1 rounded-3">
              <i className="bi bi-award fs-4"></i>
              <span className="small fw-semibold">Internships</span>
            </Link>
          </div>
          <div className="col-6 col-md-4 col-lg-2">
            <Link to="/admin/applications" className="btn btn-outline-primary w-100 py-3 text-center d-flex flex-column align-items-center gap-1 rounded-3">
              <i className="bi bi-file-earmark-text fs-4"></i>
              <span className="small fw-semibold">Applications</span>
            </Link>
          </div>
          <div className="col-6 col-md-4 col-lg-2">
            <Link to="/admin/settings" className="btn btn-outline-secondary w-100 py-3 text-center d-flex flex-column align-items-center gap-1 rounded-3">
              <i className="bi bi-gear fs-4"></i>
              <span className="small fw-semibold">Settings</span>
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
