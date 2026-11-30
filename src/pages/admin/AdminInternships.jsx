import { useState, useEffect } from 'react';
import API from '../../utils/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminInternships = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [durationFilter, setDurationFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal states
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [internshipDetails, setInternshipDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deleteConfirmInternship, setDeleteConfirmInternship] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchInternships = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'all') params.status = statusFilter;
      if (durationFilter !== 'all') params.duration = durationFilter;

      const { data } = await API.get('/admin/internships', { params });
      if (data.success) {
        setInternships(data.internships);
        setTotalPages(data.pages || 1);
        setTotalCount(data.total || 0);
      }
    } catch (err) {
      console.error('Fetch admin internships error:', err);
      setError(err.response?.data?.message || 'Failed to load internships list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInternships();
  }, [page, statusFilter, durationFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchInternships();
  };

  // Open details
  const handleOpenDetails = async (internship) => {
    setSelectedInternship(internship);
    setDetailsLoading(true);
    try {
      const { data } = await API.get(`/admin/internships/${internship._id}`);
      if (data.success) {
        setInternshipDetails(data);
      }
    } catch (err) {
      console.error('Fetch internship details error:', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetailsModal = () => {
    setSelectedInternship(null);
    setInternshipDetails(null);
  };

  // Toggle active status
  const handleToggleStatus = async (internship) => {
    setActionLoading(true);
    try {
      const { data } = await API.patch(`/admin/internships/${internship._id}/status`, {
        isActive: !internship.isActive,
      });
      if (data.success) {
        setSuccessMsg(data.message);
        setInternships((prev) =>
          prev.map((item) =>
            item._id === internship._id ? { ...item, isActive: !item.isActive } : item
          )
        );
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update internship status');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete internship
  const handleDelete = async () => {
    if (!deleteConfirmInternship) return;
    setActionLoading(true);
    try {
      const { data } = await API.delete(`/admin/internships/${deleteConfirmInternship._id}`);
      if (data.success) {
        setSuccessMsg('Internship posting and associated applications deleted successfully');
        setDeleteConfirmInternship(null);
        fetchInternships();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete internship posting');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="admin-internships-page">
      {/* Header */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold text-dark mb-1">Internship Postings Management</h4>
          <p className="text-muted small mb-0">
            Total {totalCount} student internship opportunities in MongoDB
          </p>
        </div>
        <button
          onClick={fetchInternships}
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
                placeholder="Search internships by title, company, location..."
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

          <div className="col-6 col-md-2">
            <select
              className="form-select"
              value={durationFilter}
              onChange={(e) => {
                setDurationFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Durations</option>
              <option value="3">3 Months</option>
              <option value="6">6 Months</option>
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
                  setTimeout(fetchInternships, 50);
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
            <LoadingSpinner text="Fetching internship listings..." />
          </div>
        ) : internships.length === 0 ? (
          <div className="p-5 text-center">
            <div
              className="mx-auto rounded-circle d-flex align-items-center justify-content-center bg-light text-muted mb-3"
              style={{ width: '64px', height: '64px', fontSize: '1.8rem' }}
            >
              <i className="bi bi-award"></i>
            </div>
            <h6 className="fw-bold text-dark">No internship postings found</h6>
            <p className="text-muted small mb-0">
              {search || statusFilter !== 'all'
                ? 'Try adjusting your search criteria or clearing filters.'
                : 'No internship listings stored in MongoDB yet.'}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr className="small text-secondary text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.04em' }}>
                  <th className="ps-4">Internship Role & Company</th>
                  <th>Location</th>
                  <th>Duration</th>
                  <th>Stipend</th>
                  <th>Applicants</th>
                  <th>Posted Date</th>
                  <th>Status</th>
                  <th className="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {internships.map((item) => (
                  <tr key={item._id}>
                    <td className="ps-4 py-3">
                      <div>
                        <div className="fw-semibold text-dark">
                          {item.title}
                          {item.isRemote && (
                            <span className="badge bg-info bg-opacity-10 text-info text-dark ms-2" style={{ fontSize: '0.68rem' }}>
                              Remote
                            </span>
                          )}
                        </div>
                        <small className="text-muted">
                          {item.recruiter?.companyName || item.recruiter?.name || 'Company'}
                        </small>
                      </div>
                    </td>

                    <td className="small text-secondary">
                      <i className="bi bi-geo-alt me-1 text-muted"></i>
                      {item.location}
                    </td>

                    <td className="small text-secondary">
                      <i className="bi bi-calendar3 me-1 text-muted"></i>
                      {item.duration || 'Flexible'}
                    </td>

                    <td className="small text-dark fw-semibold">
                      {item.stipend || 'Unpaid / Certificate'}
                    </td>

                    <td>
                      <span className="badge bg-warning bg-opacity-15 text-dark">
                        {item.applicationCount || 0} applied
                      </span>
                    </td>

                    <td className="small text-muted">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          item.isActive ? 'bg-success bg-opacity-15 text-success' : 'bg-secondary bg-opacity-25 text-secondary'
                        }`}
                      >
                        {item.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>

                    <td className="text-end pe-4">
                      <div className="d-inline-flex gap-1">
                        <button
                          onClick={() => handleOpenDetails(item)}
                          className="btn btn-sm btn-outline-primary"
                          title="View Details & Applicants"
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          onClick={() => handleToggleStatus(item)}
                          className={`btn btn-sm ${item.isActive ? 'btn-outline-warning' : 'btn-outline-success'}`}
                          title={item.isActive ? 'Disable Internship' : 'Activate Internship'}
                          disabled={actionLoading}
                        >
                          <i className={`bi ${item.isActive ? 'bi-pause-circle' : 'bi-play-circle'}`}></i>
                        </button>
                        <button
                          onClick={() => setDeleteConfirmInternship(item)}
                          className="btn btn-sm btn-outline-danger"
                          title="Delete Internship"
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

      {/* INTERNSHIP DETAILS MODAL */}
      {selectedInternship && (
        <div
          className="modal fade show d-block"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom py-3">
                <div>
                  <h6 className="modal-title fw-bold mb-0">{selectedInternship.title}</h6>
                  <small className="text-muted">
                    {selectedInternship.recruiter?.companyName || 'Company'} • {selectedInternship.location}
                  </small>
                </div>
                <button type="button" className="btn-close" onClick={closeDetailsModal}></button>
              </div>

              <div className="modal-body p-4">
                {detailsLoading ? (
                  <div className="py-4 text-center">
                    <LoadingSpinner text="Fetching full internship specs and applicant list..." />
                  </div>
                ) : (
                  <div>
                    {/* Key Specs */}
                    <div className="row g-3 mb-4">
                      <div className="col-sm-6 col-md-3">
                        <small className="text-muted d-block">Status</small>
                        <span className={`badge mt-1 ${selectedInternship.isActive ? 'bg-success' : 'bg-secondary'}`}>
                          {selectedInternship.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                      <div className="col-sm-6 col-md-3">
                        <small className="text-muted d-block">Duration</small>
                        <div className="fw-semibold text-dark small">
                          {internshipDetails?.internship?.duration || 'Flexible'}
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-3">
                        <small className="text-muted d-block">Stipend</small>
                        <div className="fw-semibold text-dark small">
                          {internshipDetails?.internship?.stipend || 'Unpaid / Certificate'}
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-3">
                        <small className="text-muted d-block">Openings</small>
                        <div className="fw-semibold text-dark small">
                          {internshipDetails?.internship?.openings || 1} Positions
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="mb-4">
                      <small className="text-secondary fw-semibold d-block mb-1">Internship Description:</small>
                      <p className="small text-dark mb-0" style={{ whiteSpace: 'pre-line' }}>
                        {internshipDetails?.internship?.description}
                      </p>
                    </div>

                    {/* Requirements */}
                    {internshipDetails?.internship?.requirements && internshipDetails.internship.requirements.length > 0 && (
                      <div className="mb-3">
                        <small className="text-secondary fw-semibold d-block mb-1">Eligibility & Requirements:</small>
                        <ul className="small text-dark mb-0 ps-3">
                          {internshipDetails.internship.requirements.map((req, i) => (
                            <li key={i}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Skills */}
                    {internshipDetails?.internship?.skills && internshipDetails.internship.skills.length > 0 && (
                      <div className="mb-4">
                        <small className="text-secondary fw-semibold d-block mb-2">Desired Skills:</small>
                        <div className="d-flex flex-wrap gap-1">
                          {internshipDetails.internship.skills.map((skill, i) => (
                            <span key={i} className="badge bg-warning bg-opacity-25 text-dark border">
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
                        Internship Applicants ({internshipDetails?.applications?.length || 0})
                      </h6>

                      {internshipDetails?.applications?.length > 0 ? (
                        <div className="d-flex flex-column gap-2">
                          {internshipDetails.applications.map((app) => (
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
                        <p className="text-muted small mb-0">No students have applied for this internship yet.</p>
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
      {deleteConfirmInternship && (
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
                <h5 className="fw-bold mb-2">Delete Internship Posting?</h5>
                <p className="text-muted small mb-4">
                  Are you sure you want to permanently delete{' '}
                  <strong>{deleteConfirmInternship.title}</strong>?
                  All associated applicant records will also be safely removed.
                </p>
                <div className="d-flex gap-2 justify-content-center">
                  <button
                    type="button"
                    className="btn btn-light px-4"
                    onClick={() => setDeleteConfirmInternship(null)}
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

export default AdminInternships;
