import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';
import DashboardSidebar from '../../components/DashboardSidebar';
import LoadingSpinner from '../../components/LoadingSpinner';

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobRes, appRes] = await Promise.all([
          API.get('/jobs/recruiter/my-jobs'),
          API.get('/applications/recruiter-applications'),
        ]);
        setJobs(jobRes.data.jobs || []);
        setApplications(appRes.data.applications || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const activeJobs = jobs.filter(j => j.isActive).length;
  const stats = {
    totalJobs: jobs.length,
    activeJobs,
    totalApplications: applications.length,
    shortlisted: applications.filter(a => a.status === 'shortlisted').length,
    selected: applications.filter(a => a.status === 'selected').length,
    pending: applications.filter(a => a.status === 'pending').length,
  };

  return (
    <div className="dashboard-layout">
      <DashboardSidebar />
      <div className="dashboard-content">
        <div className="mb-4">
          <h4 className="fw-bold mb-1">Recruiter Dashboard</h4>
          <p className="text-muted">
            {user?.companyName ? `Managing postings for ${user.companyName}` : 'Manage your job postings and applications'}
          </p>
        </div>

        {/* Profile Warning */}
        {!user?.companyDescription && (
          <div className="alert alert-info d-flex align-items-center gap-3 mb-4">
            <i className="bi bi-info-circle-fill fs-5"></i>
            <div>
              <strong>Welcome to your recruiter dashboard!</strong> Create job or internship postings to attract top candidates.{' '}
              <Link to="/recruiter/post-job" className="alert-link">Post an Opportunity →</Link>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="row g-4 mb-4">
          {[
            { label: 'Total Postings', value: stats.totalJobs, icon: 'bi-briefcase-fill', color: '#2563eb', bg: '#eff6ff' },
            { label: 'Active Jobs', value: stats.activeJobs, icon: 'bi-lightning-fill', color: '#10b981', bg: '#ecfdf5' },
            { label: 'Applications', value: stats.totalApplications, icon: 'bi-people-fill', color: '#f59e0b', bg: '#fffbeb' },
            { label: 'Shortlisted', value: stats.shortlisted, icon: 'bi-star-fill', color: '#0ea5e9', bg: '#f0f9ff' },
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
                <Link to="/recruiter/applications" className="btn btn-sm btn-outline-primary">View All</Link>
              </div>
              <div className="card-body px-4 pb-4">
                {loading ? <LoadingSpinner text="Loading..." /> : applications.length === 0 ? (
                  <div className="text-center py-4">
                    <i className="bi bi-inbox text-muted" style={{ fontSize: '2.5rem' }}></i>
                    <p className="text-muted mt-2">No applications received yet</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th>Applicant</th>
                          <th>Job</th>
                          <th>Status</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {applications.slice(0, 6).map((app) => (
                          <tr key={app._id}>
                            <td>
                              <div className="fw-semibold small">{app.applicant?.name}</div>
                              <div className="text-muted" style={{ fontSize: '0.75rem' }}>{app.applicant?.email}</div>
                            </td>
                            <td className="text-muted small">{app.job?.title}</td>
                            <td>
                              <span className={`badge bg-${
                                app.status === 'pending' ? 'secondary' :
                                app.status === 'shortlisted' ? 'info' :
                                app.status === 'selected' ? 'success' : 'danger'
                              }`}>
                                {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                              </span>
                            </td>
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

          {/* Quick Actions */}
          <div className="col-lg-5">
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body p-4">
                <h6 className="fw-bold mb-3"><i className="bi bi-lightning-fill me-2 text-warning"></i>Quick Actions</h6>
                <div className="d-grid gap-2">
                  <Link to="/recruiter/post-job" className="btn btn-primary">
                    <i className="bi bi-plus-circle me-2"></i>Post New Job
                  </Link>
                  <Link to="/recruiter/jobs" className="btn btn-success">
                    <i className="bi bi-briefcase me-2"></i>Manage Postings
                  </Link>
                  <Link to="/recruiter/applications" className="btn btn-outline-primary">
                    <i className="bi bi-people me-2"></i>View Applications
                  </Link>
                </div>
              </div>
            </div>

            {/* Recent Jobs */}
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white border-0 d-flex justify-content-between pt-3 px-4">
                <h6 className="fw-bold mb-0">My Recent Postings</h6>
                <Link to="/recruiter/jobs" className="btn btn-sm btn-outline-primary">View All</Link>
              </div>
              <div className="card-body px-4 pb-4">
                {loading ? <LoadingSpinner text="Loading..." /> : jobs.length === 0 ? (
                  <div className="text-center py-3">
                    <p className="text-muted small">No postings yet</p>
                    <Link to="/recruiter/post-job" className="btn btn-primary btn-sm">Post a Job</Link>
                  </div>
                ) : (
                  jobs.slice(0, 4).map(job => (
                    <div key={job._id} className="d-flex justify-content-between align-items-start py-2 border-bottom">
                      <div>
                        <div className="fw-semibold small">{job.title}</div>
                        <div className="d-flex gap-1 mt-1">
                          <span className={`badge ${job.type === 'job' ? 'bg-primary' : 'bg-success'} bg-opacity-10 ${job.type === 'job' ? 'text-primary' : 'text-success'} small`}>
                            {job.type}
                          </span>
                          <span className={`badge ${job.isActive ? 'bg-success' : 'bg-secondary'} bg-opacity-10 ${job.isActive ? 'text-success' : 'text-secondary'} small`}>
                            {job.isActive ? 'Active' : 'Closed'}
                          </span>
                        </div>
                      </div>
                      <span className="text-muted small">{job.applicationCount || 0} apps</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterDashboard;
