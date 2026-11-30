import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../utils/api';
import DashboardSidebar from '../../components/DashboardSidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    API.get('/applications/my-applications')
      .then(({ data }) => setApplications(data.applications || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = applications.filter((app) => {
    if (filterStatus && app.status !== filterStatus) return false;
    if (filterType && app.job?.type !== filterType) return false;
    return true;
  });

  const statusColors = { pending: 'secondary', shortlisted: 'info', selected: 'success', rejected: 'danger' };

  return (
    <div className="dashboard-layout">
      <DashboardSidebar />
      <div className="dashboard-content">
        <div className="mb-4">
          <h4 className="fw-bold mb-1">My Applications</h4>
          <p className="text-muted">Track all your job and internship applications</p>
        </div>

        {/* Summary Cards */}
        <div className="row g-3 mb-4">
          {[
            { label: 'Total', value: applications.length, color: 'primary' },
            { label: 'Pending', value: applications.filter(a => a.status === 'pending').length, color: 'secondary' },
            { label: 'Shortlisted', value: applications.filter(a => a.status === 'shortlisted').length, color: 'info' },
            { label: 'Selected', value: applications.filter(a => a.status === 'selected').length, color: 'success' },
            { label: 'Rejected', value: applications.filter(a => a.status === 'rejected').length, color: 'danger' },
          ].map((s, i) => (
            <div className="col-6 col-md-4 col-lg-2" key={i}>
              <div className={`card border-0 text-center p-3 bg-${s.color} bg-opacity-10`} style={{ borderRadius: '12px' }}>
                <div className={`fw-bold fs-4 text-${s.color}`}>{loading ? '—' : s.value}</div>
                <small className="text-muted">{s.label}</small>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-3">
            <div className="row g-3 align-items-center">
              <div className="col-auto">
                <label className="form-label mb-0 fw-semibold">Filter:</label>
              </div>
              <div className="col-sm-3">
                <select className="form-select form-select-sm" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="selected">Selected</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div className="col-sm-3">
                <select className="form-select form-select-sm" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                  <option value="">All Types</option>
                  <option value="job">Jobs</option>
                  <option value="internship">Internships</option>
                </select>
              </div>
              <div className="col-auto">
                <small className="text-muted">{filtered.length} of {applications.length} shown</small>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading applications..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="bi-file-text"
            title="No Applications Found"
            message={applications.length === 0 ? "You haven't applied to any jobs yet." : "No applications match your filters."}
            action={
              applications.length === 0 ? (
                <Link to="/jobs" className="btn btn-primary">
                  <i className="bi bi-briefcase me-2"></i>Browse Jobs
                </Link>
              ) : null
            }
          />
        ) : (
          <div className="card border-0 shadow-sm">
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Job Title</th>
                      <th>Company</th>
                      <th>Type</th>
                      <th>Location</th>
                      <th>Applied On</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((app, idx) => (
                      <tr key={app._id}>
                        <td className="text-muted small">{idx + 1}</td>
                        <td>
                          <div className="fw-semibold small">{app.job?.title || 'Job Removed'}</div>
                          {app.recruiterNote && (
                            <small className="text-muted"><i className="bi bi-chat-quote me-1"></i>{app.recruiterNote}</small>
                          )}
                        </td>
                        <td className="text-muted small">{app.job?.recruiter?.companyName || '—'}</td>
                        <td>
                          <span className={`badge ${app.job?.type === 'job' ? 'bg-primary' : 'bg-success'} bg-opacity-10 ${app.job?.type === 'job' ? 'text-primary' : 'text-success'}`}>
                            {app.job?.type || '—'}
                          </span>
                        </td>
                        <td className="text-muted small">{app.job?.location || '—'}</td>
                        <td className="text-muted small">{new Date(app.createdAt).toLocaleDateString('en-IN')}</td>
                        <td><StatusBadge status={app.status} /></td>
                        <td>
                          {app.job?._id && (
                            <Link to={`/jobs/${app.job._id}`} className="btn btn-sm btn-outline-primary">
                              <i className="bi bi-eye me-1"></i>View
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyApplications;
