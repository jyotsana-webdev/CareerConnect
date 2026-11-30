import { useState, useEffect } from 'react';
import API from '../../utils/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminRecruiters = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal states
  const [selectedRecruiter, setSelectedRecruiter] = useState(null);
  const [recruiterDetails, setRecruiterDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deleteConfirmRecruiter, setDeleteConfirmRecruiter] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchRecruiters = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'all') params.status = statusFilter;

      const { data } = await API.get('/admin/recruiters', { params });
      if (data.success) {
        setRecruiters(data.recruiters);
        setTotalPages(data.pages || 1);
        setTotalCount(data.total || 0);
      }
    } catch (err) {
      console.error('Fetch recruiters error:', err);
      setError(err.response?.data?.message || 'Failed to load recruiters list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecruiters();
  }, [page, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchRecruiters();
  };

  // Open details modal and fetch recruiter profile + postings
  const handleOpenDetails = async (recruiter) => {
    setSelectedRecruiter(recruiter);
    setDetailsLoading(true);
    try {
      const { data } = await API.get(`/admin/recruiters/${recruiter._id}`);
      if (data.success) {
        setRecruiterDetails(data);
      }
    } catch (err) {
      console.error('Fetch recruiter details error:', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetailsModal = () => {
    setSelectedRecruiter(null);
    setRecruiterDetails(null);
  };

  // Toggle status
  const handleToggleStatus = async (recruiter) => {
    setActionLoading(true);
    try {
      const { data } = await API.patch(`/admin/recruiters/${recruiter._id}/status`, {
        isActive: !recruiter.isActive,
      });
      if (data.success) {
        setSuccessMsg(data.message);
        setRecruiters((prev) =>
          prev.map((r) => (r._id === recruiter._id ? { ...r, isActive: !r.isActive } : r))
        );
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update recruiter status');
    } finally {
      setActionLoading(false);
    }
  };

  // Confirm delete
  const handleDelete = async () => {
    if (!deleteConfirmRecruiter) return;
    setActionLoading(true);
    try {
      const { data } = await API.delete(`/admin/recruiters/${deleteConfirmRecruiter._id}`);
      if (data.success) {
        setSuccessMsg('Recruiter account and related records deleted successfully');
        setDeleteConfirmRecruiter(null);
        fetchRecruiters();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete recruiter');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="admin-recruiters-page">
      {/* Header */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold text-dark mb-1">Recruiter & Company Management</h4>
          <p className="text-muted small mb-0">
            Total {totalCount} registered recruiters on CareerConnect
          </p>
        </div>
        <button
          onClick={fetchRecruiters}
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
                placeholder="Search by company name, contact person, email..."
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
              <option value="active">Active Recruiters Only</option>
              <option value="inactive">Inactive / Deactivated</option>
            </select>
          </div>

          <div className="col-6 col-md-4 d-flex gap-2">
            <button type="submit" className="btn btn-primary flex-grow-1">
              Search
            </button>
            {search && (
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                  setTimeout(fetchRecruiters, 50);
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
            <LoadingSpinner text="Fetching recruiter records..." />
          </div>
        ) : recruiters.length === 0 ? (
          <div className="p-5 text-center">
            <div
              className="mx-auto rounded-circle d-flex align-items-center justify-content-center bg-light text-muted mb-3"
              style={{ width: '64px', height: '64px', fontSize: '1.8rem' }}
            >
              <i className="bi bi-building"></i>
            </div>
            <h6 className="fw-bold text-dark">No recruiters found</h6>
            <p className="text-muted small mb-0">
              {search || statusFilter !== 'all'
                ? 'Try adjusting your search criteria or clearing filters.'
                : 'No recruiter accounts found in MongoDB.'}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr className="small text-secondary text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.04em' }}>
                  <th className="ps-4">Company & Recruiter</th>
                  <th>Industry / Location</th>
                  <th>Postings</th>
                  <th>Applicants</th>
                  <th>Registered</th>
                  <th>Status</th>
                  <th className="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recruiters.map((recruiter) => (
                  <tr key={recruiter._id}>
                    <td className="ps-4 py-3">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center text-dark fw-bold"
                          style={{
                            width: '38px',
                            height: '38px',
                            background: '#fef3c7',
                            color: '#92400e',
                            fontSize: '0.95rem',
                          }}
                        >
                          <i className="bi bi-building"></i>
                        </div>
                        <div>
                          <div className="fw-semibold text-dark">
                            {recruiter.companyName || 'Company Not Set'}
                          </div>
                          <small className="text-muted">
                            {recruiter.name} ({recruiter.email})
                          </small>
                        </div>
                      </div>
                    </td>

                    <td className="small text-secondary">
                      <div>{recruiter.industry || 'General Industry'}</div>
                      <small className="text-muted">
                        {recruiter.companyLocation || recruiter.location || 'Location not specified'}
                      </small>
                    </td>

                    <td>
                      <span className="badge bg-primary bg-opacity-10 text-primary">
                        {recruiter.totalPostings ?? 0} total
                      </span>
                      <small className="text-muted d-block" style={{ fontSize: '0.7rem' }}>
                        {recruiter.jobsCount || 0} jobs • {recruiter.internshipsCount || 0} interns
                      </small>
                    </td>

                    <td>
                      <span className="badge bg-success bg-opacity-10 text-success">
                        {recruiter.applicationsCount ?? 0} received
                      </span>
                    </td>

                    <td className="small text-muted">
                      {new Date(recruiter.createdAt).toLocaleDateString()}
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          recruiter.isActive ? 'bg-success bg-opacity-15 text-success' : 'bg-danger bg-opacity-15 text-danger'
                        }`}
                      >
                        {recruiter.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>

                    <td className="text-end pe-4">
                      <div className="d-inline-flex gap-1">
                        <button
                          onClick={() => handleOpenDetails(recruiter)}
                          className="btn btn-sm btn-outline-primary"
                          title="View Company & Postings"
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          onClick={() => handleToggleStatus(recruiter)}
                          className={`btn btn-sm ${recruiter.isActive ? 'btn-outline-warning' : 'btn-outline-success'}`}
                          title={recruiter.isActive ? 'Deactivate Recruiter' : 'Activate Recruiter'}
                          disabled={actionLoading}
                        >
                          <i className={`bi ${recruiter.isActive ? 'bi-pause-circle' : 'bi-play-circle'}`}></i>
                        </button>
                        <button
                          onClick={() => setDeleteConfirmRecruiter(recruiter)}
                          className="btn btn-sm btn-outline-danger"
                          title="Delete Recruiter"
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

      {/* RECRUITER DETAILS MODAL */}
      {selectedRecruiter && (
        <div
          className="modal fade show d-block"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom py-3">
                <div className="d-flex align-items-center gap-2">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center text-dark fw-bold"
                    style={{ width: '40px', height: '40px', background: '#fef3c7' }}
                  >
                    <i className="bi bi-building"></i>
                  </div>
                  <div>
                    <h6 className="modal-title fw-bold mb-0">
                      {selectedRecruiter.companyName || 'Company Details'}
                    </h6>
                    <small className="text-muted">
                      Contact: {selectedRecruiter.name} ({selectedRecruiter.email})
                    </small>
                  </div>
                </div>
                <button type="button" className="btn-close" onClick={closeDetailsModal}></button>
              </div>

              <div className="modal-body p-4">
                {detailsLoading ? (
                  <div className="py-4 text-center">
                    <LoadingSpinner text="Fetching full company info & postings..." />
                  </div>
                ) : (
                  <div>
                    {/* Company Details Grid */}
                    <div className="row g-3 mb-4">
                      <div className="col-sm-6 col-md-4">
                        <small className="text-muted d-block">Account Status</small>
                        <span className={`badge mt-1 ${selectedRecruiter.isActive ? 'bg-success' : 'bg-danger'}`}>
                          {selectedRecruiter.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </div>
                      <div className="col-sm-6 col-md-4">
                        <small className="text-muted d-block">Industry</small>
                        <div className="fw-semibold text-dark small">
                          {recruiterDetails?.recruiter?.industry || 'Not specified'}
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-4">
                        <small className="text-muted d-block">Company Size</small>
                        <div className="fw-semibold text-dark small">
                          {recruiterDetails?.recruiter?.companySize || 'Not specified'}
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-4">
                        <small className="text-muted d-block">Location</small>
                        <div className="fw-semibold text-dark small">
                          {recruiterDetails?.recruiter?.companyLocation || 'Not specified'}
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-4">
                        <small className="text-muted d-block">Registered Date</small>
                        <div className="fw-semibold text-dark small">
                          {new Date(selectedRecruiter.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-4">
                        <small className="text-muted d-block">Company Website</small>
                        {recruiterDetails?.recruiter?.companyWebsite ? (
                          <a
                            href={recruiterDetails.recruiter.companyWebsite}
                            target="_blank"
                            rel="noreferrer"
                            className="small text-primary text-decoration-none d-inline-flex align-items-center gap-1"
                          >
                            <i className="bi bi-box-arrow-up-right"></i>
                            <span className="text-truncate" style={{ maxWidth: '200px' }}>
                              {recruiterDetails.recruiter.companyWebsite}
                            </span>
                          </a>
                        ) : (
                          <span className="text-muted small">Not provided</span>
                        )}
                      </div>
                    </div>

                    {/* Company Description */}
                    {recruiterDetails?.recruiter?.companyDescription && (
                      <div className="mb-4 p-3 bg-light rounded-3">
                        <small className="text-secondary fw-semibold d-block mb-1">Company Description:</small>
                        <p className="small text-dark mb-0">{recruiterDetails.recruiter.companyDescription}</p>
                      </div>
                    )}

                    {/* Postings by this Recruiter */}
                    <div className="mt-4 pt-3 border-top">
                      <h6 className="fw-bold text-dark mb-3">
                        <i className="bi bi-briefcase text-primary me-2"></i>
                        Postings ({recruiterDetails?.postings?.length || 0})
                      </h6>

                      {recruiterDetails?.postings?.length > 0 ? (
                        <div className="d-flex flex-column gap-2">
                          {recruiterDetails.postings.map((post) => (
                            <div
                              key={post._id}
                              className="p-3 border rounded-3 bg-white d-flex justify-content-between align-items-center"
                            >
                              <div>
                                <div className="fw-semibold text-dark small">
                                  {post.title}
                                  <span className="badge bg-light text-secondary ms-2 border text-capitalize">
                                    {post.type}
                                  </span>
                                  {post.isRemote && (
                                    <span className="badge bg-info bg-opacity-10 text-info text-dark ms-1">
                                      Remote
                                    </span>
                                  )}
                                </div>
                                <small className="text-muted">
                                  {post.location} • Posted {new Date(post.createdAt).toLocaleDateString()}
                                </small>
                              </div>
                              <div className="d-flex align-items-center gap-2">
                                <span className={`badge ${post.isActive ? 'bg-success' : 'bg-secondary'}`}>
                                  {post.isActive ? 'Active' : 'Disabled'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted small mb-0">No job or internship opportunities posted yet.</p>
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
      {deleteConfirmRecruiter && (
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
                <h5 className="fw-bold mb-2">Delete Recruiter Account?</h5>
                <p className="text-muted small mb-4">
                  Are you sure you want to permanently delete{' '}
                  <strong>{deleteConfirmRecruiter.companyName || deleteConfirmRecruiter.name}</strong> ({deleteConfirmRecruiter.email})?
                  This action will also safely clean up all job/internship postings created by this recruiter and related application records.
                </p>
                <div className="d-flex gap-2 justify-content-center">
                  <button
                    type="button"
                    className="btn btn-light px-4"
                    onClick={() => setDeleteConfirmRecruiter(null)}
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

export default AdminRecruiters;
