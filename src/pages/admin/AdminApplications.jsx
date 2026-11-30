import { useState, useEffect } from 'react';
import API from '../../utils/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Search & Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal states
  const [selectedApp, setSelectedApp] = useState(null);
  const [appDetails, setAppDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deleteConfirmApp, setDeleteConfirmApp] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Status edit inside modal
  const [editStatus, setEditStatus] = useState('');
  const [editNote, setEditNote] = useState('');

  const fetchApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'all') params.status = statusFilter;
      if (typeFilter !== 'all') params.type = typeFilter;

      const { data } = await API.get('/admin/applications', { params });
      if (data.success) {
        setApplications(data.applications);
        setTotalPages(data.pages || 1);
        setTotalCount(data.total || 0);
      }
    } catch (err) {
      console.error('Fetch applications error:', err);
      setError(err.response?.data?.message || 'Failed to load applications list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [page, statusFilter, typeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchApplications();
  };

  // Open details
  const handleOpenDetails = async (app) => {
    setSelectedApp(app);
    setEditStatus(app.status);
    setEditNote(app.recruiterNote || '');
    setDetailsLoading(true);
    try {
      const { data } = await API.get(`/admin/applications/${app._id}`);
      if (data.success) {
        setAppDetails(data.application);
        setEditStatus(data.application.status);
        setEditNote(data.application.recruiterNote || '');
      }
    } catch (err) {
      console.error('Fetch application details error:', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetailsModal = () => {
    setSelectedApp(null);
    setAppDetails(null);
  };

  // Quick Status change from table or modal
  const handleUpdateStatus = async (appId, newStatus, note = undefined) => {
    setActionLoading(true);
    try {
      const payload = { status: newStatus };
      if (note !== undefined) payload.recruiterNote = note;

      const { data } = await API.patch(`/admin/applications/${appId}/status`, payload);
      if (data.success) {
        setSuccessMsg(data.message);
        setApplications((prev) =>
          prev.map((a) => (a._id === appId ? { ...a, status: newStatus, recruiterNote: note } : a))
        );
        if (selectedApp) {
          setSelectedApp((prev) => ({ ...prev, status: newStatus, recruiterNote: note }));
        }
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update application status');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete application
  const handleDelete = async () => {
    if (!deleteConfirmApp) return;
    setActionLoading(true);
    try {
      const { data } = await API.delete(`/admin/applications/${deleteConfirmApp._id}`);
      if (data.success) {
        setSuccessMsg('Application deleted successfully');
        setDeleteConfirmApp(null);
        fetchApplications();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete application');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'selected':
        return 'bg-success bg-opacity-15 text-success';
      case 'shortlisted':
        return 'bg-primary bg-opacity-15 text-primary';
      case 'rejected':
        return 'bg-danger bg-opacity-15 text-danger';
      default:
        return 'bg-warning bg-opacity-15 text-warning text-dark';
    }
  };

  return (
    <div className="admin-applications-page">
      {/* Header */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold text-dark mb-1">Applications Management</h4>
          <p className="text-muted small mb-0">
            Total {totalCount} student applications submitted across the platform
          </p>
        </div>
        <button
          onClick={fetchApplications}
          className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2 align-self-start"
        >
          <i className="bi bi-arrow-clockwise"></i>
          <span>Reload</span>
        </button>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="alert alert-success alert-dismissible fade show d-flex align-items-center gap-2" role="alert">
          <i className="bi bi-check-circle-fill"></i>
          <div>{successMsg}</div>
          <button type="button" className="btn-close" onClick={() => setSuccessMsg('')}></button>
        </div>
      )}

      {error && (
        <div className="alert alert-danger alert-dismissible fade show d-flex align-items-center gap-2" role="alert">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <div>{error}</div>
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      {/* Search and Filters Bar */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
          <div className="col-12 col-md-5">
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0 text-muted">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search by student, email, job title, company..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-6 col-md-3">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Application Statuses</option>
              <option value="pending">Pending Review</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="selected">Selected / Hired</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="col-6 col-md-2">
            <select
              className="form-select"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Types</option>
              <option value="job">Jobs Only</option>
              <option value="internship">Internships Only</option>
            </select>
          </div>

          <div className="col-12 col-md-2 d-flex gap-2">
            <button type="submit" className="btn btn-primary flex-grow-1">
              Filter
            </button>
            {search && (
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                  setTimeout(fetchApplications, 50);
                }}
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Table Card */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
        {loading ? (
          <div className="p-5 text-center">
            <LoadingSpinner text="Fetching applications records..." />
          </div>
        ) : applications.length === 0 ? (
          <div className="p-5 text-center">
            <div
              className="mx-auto rounded-circle d-flex align-items-center justify-content-center bg-light text-muted mb-3"
              style={{ width: '64px', height: '64px', fontSize: '1.8rem' }}
            >
              <i className="bi bi-file-earmark-text"></i>
            </div>
            <h6 className="fw-bold text-dark">No applications found</h6>
            <p className="text-muted small mb-0">
              {search || statusFilter !== 'all' || typeFilter !== 'all'
                ? 'Try adjusting your search criteria or clearing filters.'
                : 'No student applications registered in MongoDB yet.'}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr className="small text-secondary text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.04em' }}>
                  <th className="ps-4">Applicant</th>
                  <th>Opportunity Applied For</th>
                  <th>Company</th>
                  <th>Applied Date</th>
                  <th>Status</th>
                  <th className="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td className="ps-4 py-3">
                      <div>
                        <div className="fw-semibold text-dark">{app.applicant?.name || 'Applicant'}</div>
                        <small className="text-muted">{app.applicant?.email}</small>
                      </div>
                    </td>

                    <td>
                      <div>
                        <span className="fw-semibold text-dark small">{app.job?.title || 'Posting'}</span>
                        <span className="badge bg-light text-secondary ms-2 border text-capitalize" style={{ fontSize: '0.7rem' }}>
                          {app.job?.type || 'job'}
                        </span>
                      </div>
                      <small className="text-muted">{app.job?.location}</small>
                    </td>

                    <td className="small text-secondary">
                      <i className="bi bi-building me-1 text-muted"></i>
                      {app.recruiter?.companyName || app.recruiter?.name || 'Company'}
                    </td>

                    <td className="small text-muted">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </td>

                    <td>
                      <select
                        className={`form-select form-select-sm fw-semibold ${getStatusBadgeClass(app.status)}`}
                        style={{ width: '135px', fontSize: '0.75rem', cursor: 'pointer' }}
                        value={app.status}
                        onChange={(e) => handleUpdateStatus(app._id, e.target.value)}
                        disabled={actionLoading}
                      >
                        <option value="pending">Pending</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="selected">Selected</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>

                    <td className="text-end pe-4">
                      <div className="d-inline-flex gap-1">
                        <button
                          onClick={() => handleOpenDetails(app)}
                          className="btn btn-sm btn-outline-primary"
                          title="View Application Details"
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          onClick={() => setDeleteConfirmApp(app)}
                          className="btn btn-sm btn-outline-danger"
                          title="Delete Application"
                          disabled={actionLoading}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-3 border-top d-flex justify-content-between align-items-center">
            <small className="text-muted">
              Page {page} of {totalPages} ({totalCount} total)
            </small>
            <div className="btn-group btn-group-sm">
              <button
                className="btn btn-outline-secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <button
                className="btn btn-outline-secondary"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* APPLICATION DETAILS MODAL */}
      {selectedApp && (
        <div
          className="modal fade show d-block"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom py-3">
                <div>
                  <h6 className="modal-title fw-bold mb-0">Application Review</h6>
                  <small className="text-muted">
                    {selectedApp.applicant?.name} → {selectedApp.job?.title}
                  </small>
                </div>
                <button type="button" className="btn-close" onClick={closeDetailsModal}></button>
              </div>

              <div className="modal-body p-4">
                {detailsLoading ? (
                  <div className="py-4 text-center">
                    <LoadingSpinner text="Fetching full application information..." />
                  </div>
                ) : (
                  <div>
                    {/* Applicant & Opportunity Summary */}
                    <div className="row g-3 mb-4 p-3 bg-light rounded-3">
                      <div className="col-sm-6">
                        <small className="text-secondary fw-semibold d-block mb-1">Candidate Info</small>
                        <div className="fw-bold text-dark">{appDetails?.applicant?.name}</div>
                        <div className="small text-muted">{appDetails?.applicant?.email}</div>
                        {appDetails?.applicant?.phone && (
                          <div className="small text-muted">Phone: {appDetails.applicant.phone}</div>
                        )}
                        {appDetails?.applicant?.location && (
                          <div className="small text-muted">Location: {appDetails.applicant.location}</div>
                        )}
                      </div>

                      <div className="col-sm-6">
                        <small className="text-secondary fw-semibold d-block mb-1">Position Applied</small>
                        <div className="fw-bold text-dark">
                          {appDetails?.job?.title}
                          <span className="badge bg-primary bg-opacity-10 text-primary ms-2 text-capitalize">
                            {appDetails?.job?.type}
                          </span>
                        </div>
                        <div className="small text-muted">
                          Company: {appDetails?.recruiter?.companyName || appDetails?.recruiter?.name}
                        </div>
                        <div className="small text-muted">
                          Submitted on: {new Date(selectedApp.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Resume Link */}
                    <div className="mb-4">
                      <small className="text-secondary fw-semibold d-block mb-1">Resume / Portfolio:</small>
                      {appDetails?.resumeLink || appDetails?.applicant?.resumeLink ? (
                        <a
                          href={appDetails.resumeLink || appDetails.applicant.resumeLink}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-2"
                        >
                          <i className="bi bi-file-earmark-pdf"></i>
                          <span>Open Candidate Resume Link</span>
                          <i className="bi bi-box-arrow-up-right"></i>
                        </a>
                      ) : (
                        <span className="text-muted small">No resume link provided in this application</span>
                      )}
                    </div>

                    {/* Cover Letter */}
                    {appDetails?.coverLetter && (
                      <div className="mb-4">
                        <small className="text-secondary fw-semibold d-block mb-1">Cover Letter / Note:</small>
                        <div className="p-3 border rounded-3 bg-white small text-dark" style={{ whiteSpace: 'pre-line' }}>
                          {appDetails.coverLetter}
                        </div>
                      </div>
                    )}

                    {/* Skills */}
                    {appDetails?.applicant?.skills && appDetails.applicant.skills.length > 0 && (
                      <div className="mb-4">
                        <small className="text-secondary fw-semibold d-block mb-2">Candidate Skills:</small>
                        <div className="d-flex flex-wrap gap-1">
                          {appDetails.applicant.skills.map((s, i) => (
                            <span key={i} className="badge bg-light text-secondary border">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Status Management Box */}
                    <div className="p-3 border rounded-3 bg-light">
                      <h6 className="fw-bold text-dark mb-3">
                        <i className="bi bi-sliders text-primary me-2"></i>
                        Update Application Status
                      </h6>
                      <div className="row g-3">
                        <div className="col-sm-5">
                          <label className="form-label small fw-semibold text-secondary">Status</label>
                          <select
                            className="form-select form-select-sm"
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value)}
                          >
                            <option value="pending">Pending</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="selected">Selected</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </div>
                        <div className="col-sm-7">
                          <label className="form-label small fw-semibold text-secondary">Recruiter Note (Optional)</label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Add evaluation note..."
                            value={editNote}
                            onChange={(e) => setEditNote(e.target.value)}
                          />
                        </div>
                        <div className="col-12 text-end">
                          <button
                            type="button"
                            className="btn btn-primary btn-sm px-3"
                            disabled={actionLoading}
                            onClick={() => handleUpdateStatus(selectedApp._id, editStatus, editNote)}
                          >
                            {actionLoading ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer py-2">
                <button type="button" className="btn btn-secondary btn-sm" onClick={closeDetailsModal}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {deleteConfirmApp && (
        <div
          className="modal fade show d-block"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1070 }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '420px' }}>
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-body p-4 text-center">
                <div
                  className="mx-auto rounded-circle d-flex align-items-center justify-content-center bg-danger bg-opacity-10 text-danger mb-3"
                  style={{ width: '56px', height: '56px', fontSize: '1.8rem' }}
                >
                  <i className="bi bi-trash-fill"></i>
                </div>
                <h5 className="fw-bold mb-2">Delete Application Record?</h5>
                <p className="text-muted small mb-4">
                  Are you sure you want to permanently delete the application from{' '}
                  <strong>{deleteConfirmApp.applicant?.name || 'Applicant'}</strong> for{' '}
                  <strong>{deleteConfirmApp.job?.title || 'Posting'}</strong>?
                </p>
                <div className="d-flex gap-2 justify-content-center">
                  <button
                    type="button"
                    className="btn btn-light px-4"
                    onClick={() => setDeleteConfirmApp(null)}
                    disabled={actionLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger px-4"
                    onClick={handleDelete}
                    disabled={actionLoading}
                  >
                    {actionLoading ? 'Deleting...' : 'Delete Permanently'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminApplications;
