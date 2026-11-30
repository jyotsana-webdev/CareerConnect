import { useState, useEffect } from 'react';
import API from '../../utils/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [experienceFilter, setExperienceFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal states
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobDetails, setJobDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deleteConfirmJob, setDeleteConfirmJob] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchJobs = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (categoryFilter !== 'all') params.category = categoryFilter;
      if (statusFilter !== 'all') params.status = statusFilter;
      if (experienceFilter !== 'all') params.experienceLevel = experienceFilter;

      const { data } = await API.get('/admin/jobs', { params });
      if (data.success) {
        setJobs(data.jobs);
        setTotalPages(data.pages || 1);
        setTotalCount(data.total || 0);
      }
    } catch (err) {
      console.error('Fetch admin jobs error:', err);
      setError(err.response?.data?.message || 'Failed to load jobs list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [page, categoryFilter, statusFilter, experienceFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  // Open details
  const handleOpenDetails = async (job) => {
    setSelectedJob(job);
    setDetailsLoading(true);
    try {
      const { data } = await API.get(`/admin/jobs/${job._id}`);
      if (data.success) {
        setJobDetails(data);
      }
    } catch (err) {
      console.error('Fetch job details error:', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetailsModal = () => {
    setSelectedJob(null);
    setJobDetails(null);
  };

  // Toggle active status
  const handleToggleStatus = async (job) => {
    setActionLoading(true);
    try {
      const { data } = await API.patch(`/admin/jobs/${job._id}/status`, {
        isActive: !job.isActive,
      });
      if (data.success) {
        setSuccessMsg(data.message);
        setJobs((prev) =>
          prev.map((j) => (j._id === job._id ? { ...j, isActive: !j.isActive } : j))
        );
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update job status');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete job
  const handleDelete = async () => {
    if (!deleteConfirmJob) return;
    setActionLoading(true);
    try {
      const { data } = await API.delete(`/admin/jobs/${deleteConfirmJob._id}`);
      if (data.success) {
        setSuccessMsg('Job posting and associated applications deleted successfully');
        setDeleteConfirmJob(null);
        fetchJobs();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete job posting');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="admin-jobs-page">
      {/* Header */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold text-dark mb-1">Job Postings Management</h4>
          <p className="text-muted small mb-0">
            Total {totalCount} full-time / regular job postings in MongoDB
          </p>
        </div>
        <button
          onClick={fetchJobs}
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
          <div className="col-12 col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0 text-muted">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search jobs by title, company, location..."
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
              <option value="all">All Statuses</option>
              <option value="active">Active Postings Only</option>
              <option value="inactive">Disabled / Inactive</option>
            </select>
          </div>

          <div className="col-6 col-md-3">
            <select
              className="form-select"
              value={experienceFilter}
              onChange={(e) => {
                setExperienceFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Experience Levels</option>
              <option value="entry">Entry Level</option>
              <option value="mid">Mid Level</option>
              <option value="senior">Senior Level</option>
              <option value="any">Any Experience</option>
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
                  setTimeout(fetchJobs, 50);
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
            <LoadingSpinner text="Fetching job listings..." />
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-5 text-center">
            <div
              className="mx-auto rounded-circle d-flex align-items-center justify-content-center bg-light text-muted mb-3"
              style={{ width: '64px', height: '64px', fontSize: '1.8rem' }}
            >
              <i className="bi bi-briefcase"></i>
            </div>
            <h6 className="fw-bold text-dark">No job postings found</h6>
            <p className="text-muted small mb-0">
              {search || statusFilter !== 'all' || experienceFilter !== 'all'
                ? 'Try adjusting your search criteria or clearing filters.'
                : 'No job listings stored in MongoDB yet.'}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr className="small text-secondary text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.04em' }}>
                  <th className="ps-4">Job Title & Company</th>
                  <th>Location</th>
                  <th>Salary Range</th>
                  <th>Category</th>
                  <th>Applicants</th>
                  <th>Posted Date</th>
                  <th>Status</th>
                  <th className="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job._id}>
                    <td className="ps-4 py-3">
                      <div>
                        <div className="fw-semibold text-dark">
                          {job.title}
                          {job.isRemote && (
                            <span className="badge bg-info bg-opacity-10 text-info text-dark ms-2" style={{ fontSize: '0.68rem' }}>
                              Remote
                            </span>
                          )}
                        </div>
                        <small className="text-muted">
                          {job.recruiter?.companyName || job.recruiter?.name || 'Company'}
                        </small>
                      </div>
                    </td>

                    <td className="small text-secondary">
                      <i className="bi bi-geo-alt me-1 text-muted"></i>
                      {job.location}
                    </td>

                    <td className="small text-secondary">
                      {job.salaryMin && job.salaryMax ? (
                        <span>₹{(job.salaryMin / 100000).toFixed(1)}L - ₹{(job.salaryMax / 100000).toFixed(1)}L</span>
                      ) : (
                        <span className="text-muted">Not specified</span>
                      )}
                    </td>

                    <td>
                      <span className="badge bg-light text-secondary border">
                        {job.category || 'General'}
                      </span>
                    </td>

                    <td>
                      <span className="badge bg-primary bg-opacity-10 text-primary">
                        {job.applicationCount || 0} applied
                      </span>
                    </td>

                    <td className="small text-muted">
                      {new Date(job.createdAt).toLocaleDateString()}
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          job.isActive ? 'bg-success bg-opacity-15 text-success' : 'bg-secondary bg-opacity-25 text-secondary'
                        }`}
                      >
                        {job.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>

                    <td className="text-end pe-4">
                      <div className="d-inline-flex gap-1">
                        <button
                          onClick={() => handleOpenDetails(job)}
                          className="btn btn-sm btn-outline-primary"
                          title="View Details & Applicants"
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          onClick={() => handleToggleStatus(job)}
                          className={`btn btn-sm ${job.isActive ? 'btn-outline-warning' : 'btn-outline-success'}`}
                          title={job.isActive ? 'Disable Job Posting' : 'Activate Job Posting'}
                          disabled={actionLoading}
                        >
                          <i className={`bi ${job.isActive ? 'bi-pause-circle' : 'bi-play-circle'}`}></i>
                        </button>
                        <button
                          onClick={() => setDeleteConfirmJob(job)}
                          className="btn btn-sm btn-outline-danger"
                          title="Delete Job"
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

      {/* JOB DETAILS MODAL */}
      {selectedJob && (
        <div
          className="modal fade show d-block"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom py-3">
                <div>
                  <h6 className="modal-title fw-bold mb-0">{selectedJob.title}</h6>
                  <small className="text-muted">
                    {selectedJob.recruiter?.companyName || 'Company'} • {selectedJob.location}
                  </small>
                </div>
                <button type="button" className="btn-close" onClick={closeDetailsModal}></button>
              </div>

              <div className="modal-body p-4">
                {detailsLoading ? (
                  <div className="py-4 text-center">
                    <LoadingSpinner text="Fetching full job specs and applicant list..." />
                  </div>
                ) : (
                  <div>
                    {/* Key Specs */}
                    <div className="row g-3 mb-4">
                      <div className="col-sm-6 col-md-3">
                        <small className="text-muted d-block">Status</small>
                        <span className={`badge mt-1 ${selectedJob.isActive ? 'bg-success' : 'bg-secondary'}`}>
                          {selectedJob.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                      <div className="col-sm-6 col-md-3">
                        <small className="text-muted d-block">Experience</small>
                        <div className="fw-semibold text-dark small text-capitalize">
                          {jobDetails?.job?.experienceLevel || 'Any'}
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-3">
                        <small className="text-muted d-block">Openings</small>
                        <div className="fw-semibold text-dark small">
                          {jobDetails?.job?.openings || 1} Positions
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-3">
                        <small className="text-muted d-block">Salary Range</small>
                        <div className="fw-semibold text-dark small">
                          {jobDetails?.job?.salaryMin && jobDetails?.job?.salaryMax
                            ? `₹${jobDetails.job.salaryMin.toLocaleString()} - ₹${jobDetails.job.salaryMax.toLocaleString()}`
                            : 'Negotiable'}
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="mb-4">
                      <small className="text-secondary fw-semibold d-block mb-1">Job Description:</small>
                      <p className="small text-dark mb-0" style={{ whiteSpace: 'pre-line' }}>
                        {jobDetails?.job?.description}
                      </p>
                    </div>

                    {/* Requirements */}
                    {jobDetails?.job?.requirements && jobDetails.job.requirements.length > 0 && (
                      <div className="mb-3">
                        <small className="text-secondary fw-semibold d-block mb-1">Key Requirements:</small>
                        <ul className="small text-dark mb-0 ps-3">
                          {jobDetails.job.requirements.map((req, i) => (
                            <li key={i}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Skills */}
                    {jobDetails?.job?.skills && jobDetails.job.skills.length > 0 && (
                      <div className="mb-4">
                        <small className="text-secondary fw-semibold d-block mb-2">Required Skills:</small>
                        <div className="d-flex flex-wrap gap-1">
                          {jobDetails.job.skills.map((skill, i) => (
                            <span key={i} className="badge bg-primary bg-opacity-10 text-primary border">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Applicants List */}
                    <div className="mt-4 pt-3 border-top">
                      <h6 className="fw-bold text-dark mb-3">
                        <i className="bi bi-people text-primary me-2"></i>
                        Applicants for this Job ({jobDetails?.applications?.length || 0})
                      </h6>

                      {jobDetails?.applications?.length > 0 ? (
                        <div className="d-flex flex-column gap-2">
                          {jobDetails.applications.map((app) => (
                            <div
                              key={app._id}
                              className="p-3 border rounded-3 bg-white d-flex justify-content-between align-items-center"
                            >
                              <div>
                                <div className="fw-semibold text-dark small">
                                  {app.applicant?.name || 'Applicant'}
                                </div>
                                <small className="text-muted">
                                  {app.applicant?.email} • Applied {new Date(app.createdAt).toLocaleDateString()}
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
                              >
                                {app.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted small mb-0">No candidates have applied for this job yet.</p>
                      )}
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
      {deleteConfirmJob && (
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
                <h5 className="fw-bold mb-2">Delete Job Posting?</h5>
                <p className="text-muted small mb-4">
                  Are you sure you want to permanently delete{' '}
                  <strong>{deleteConfirmJob.title}</strong>?
                  All associated applicant records for this job will also be removed.
                </p>
                <div className="d-flex gap-2 justify-content-center">
                  <button
                    type="button"
                    className="btn btn-light px-4"
                    onClick={() => setDeleteConfirmJob(null)}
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

export default AdminJobs;
