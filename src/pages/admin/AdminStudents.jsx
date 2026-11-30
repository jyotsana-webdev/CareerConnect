import { useState, useEffect } from 'react';
import API from '../../utils/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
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
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deleteConfirmStudent, setDeleteConfirmStudent] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'all') params.status = statusFilter;

      const { data } = await API.get('/admin/students', { params });
      if (data.success) {
        setStudents(data.students);
        setTotalPages(data.pages || 1);
        setTotalCount(data.total || 0);
      }
    } catch (err) {
      console.error('Fetch students error:', err);
      setError(err.response?.data?.message || 'Failed to load students list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [page, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStudents();
  };

  // Open details modal and fetch student profile + applications
  const handleOpenDetails = async (student) => {
    setSelectedStudent(student);
    setDetailsLoading(true);
    try {
      const { data } = await API.get(`/admin/students/${student._id}`);
      if (data.success) {
        setStudentDetails(data);
      }
    } catch (err) {
      console.error('Fetch student details error:', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetailsModal = () => {
    setSelectedStudent(null);
    setStudentDetails(null);
  };

  // Toggle status
  const handleToggleStatus = async (student) => {
    setActionLoading(true);
    try {
      const { data } = await API.patch(`/admin/students/${student._id}/status`, {
        isActive: !student.isActive,
      });
      if (data.success) {
        setSuccessMsg(data.message);
        setStudents((prev) =>
          prev.map((s) => (s._id === student._id ? { ...s, isActive: !s.isActive } : s))
        );
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update student status');
    } finally {
      setActionLoading(false);
    }
  };

  // Confirm delete
  const handleDelete = async () => {
    if (!deleteConfirmStudent) return;
    setActionLoading(true);
    try {
      const { data } = await API.delete(`/admin/students/${deleteConfirmStudent._id}`);
      if (data.success) {
        setSuccessMsg('Student and associated records deleted successfully');
        setDeleteConfirmStudent(null);
        fetchStudents();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete student');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="admin-students-page">
      {/* Header */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold text-dark mb-1">Student Management</h4>
          <p className="text-muted small mb-0">
            Total {totalCount} registered students on CareerConnect
          </p>
        </div>
        <button
          onClick={fetchStudents}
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
                placeholder="Search students by name, email, location..."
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
              <option value="active">Active Accounts Only</option>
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
                  setTimeout(fetchStudents, 50);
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
            <LoadingSpinner text="Fetching student records..." />
          </div>
        ) : students.length === 0 ? (
          <div className="p-5 text-center">
            <div
              className="mx-auto rounded-circle d-flex align-items-center justify-content-center bg-light text-muted mb-3"
              style={{ width: '64px', height: '64px', fontSize: '1.8rem' }}
            >
              <i className="bi bi-mortarboard"></i>
            </div>
            <h6 className="fw-bold text-dark">No students found</h6>
            <p className="text-muted small mb-0">
              {search || statusFilter !== 'all'
                ? 'Try adjusting your search criteria or clearing filters.'
                : 'No registered student accounts found in MongoDB.'}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr className="small text-secondary text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.04em' }}>
                  <th className="ps-4">Student</th>
                  <th>Location</th>
                  <th>Applications</th>
                  <th>Registered</th>
                  <th>Status</th>
                  <th className="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    <td className="ps-4 py-3">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center text-primary fw-bold"
                          style={{
                            width: '38px',
                            height: '38px',
                            background: '#eff6ff',
                            fontSize: '0.95rem',
                          }}
                        >
                          {student.name?.charAt(0)?.toUpperCase() || 'S'}
                        </div>
                        <div>
                          <div className="fw-semibold text-dark">{student.name}</div>
                          <small className="text-muted">{student.email}</small>
                        </div>
                      </div>
                    </td>

                    <td className="small text-secondary">
                      {student.location ? (
                        <span><i className="bi bi-geo-alt me-1 text-muted"></i>{student.location}</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>

                    <td>
                      <span className="badge bg-primary bg-opacity-10 text-primary">
                        {student.applicationsCount ?? 0} submitted
                      </span>
                    </td>

                    <td className="small text-muted">
                      {new Date(student.createdAt).toLocaleDateString()}
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          student.isActive ? 'bg-success bg-opacity-15 text-success' : 'bg-danger bg-opacity-15 text-danger'
                        }`}
                      >
                        {student.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>

                    <td className="text-end pe-4">
                      <div className="d-inline-flex gap-1">
                        <button
                          onClick={() => handleOpenDetails(student)}
                          className="btn btn-sm btn-outline-primary"
                          title="View Details & Applications"
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          onClick={() => handleToggleStatus(student)}
                          className={`btn btn-sm ${student.isActive ? 'btn-outline-warning' : 'btn-outline-success'}`}
                          title={student.isActive ? 'Deactivate Student' : 'Activate Student'}
                          disabled={actionLoading}
                        >
                          <i className={`bi ${student.isActive ? 'bi-pause-circle' : 'bi-play-circle'}`}></i>
                        </button>
                        <button
                          onClick={() => setDeleteConfirmStudent(student)}
                          className="btn btn-sm btn-outline-danger"
                          title="Delete Student"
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

      {/* STUDENT DETAILS MODAL */}
      {selectedStudent && (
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
                    className="rounded-circle d-flex align-items-center justify-content-center text-primary fw-bold"
                    style={{ width: '40px', height: '40px', background: '#eff6ff' }}
                  >
                    {selectedStudent.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <h6 className="modal-title fw-bold mb-0">{selectedStudent.name}</h6>
                    <small className="text-muted">{selectedStudent.email}</small>
                  </div>
                </div>
                <button type="button" className="btn-close" onClick={closeDetailsModal}></button>
              </div>

              <div className="modal-body p-4">
                {detailsLoading ? (
                  <div className="py-4 text-center">
                    <LoadingSpinner text="Fetching full profile & application history..." />
                  </div>
                ) : (
                  <div>
                    {/* Basic Info Grid */}
                    <div className="row g-3 mb-4">
                      <div className="col-sm-6 col-md-4">
                        <small className="text-muted d-block">Account Status</small>
                        <span className={`badge mt-1 ${selectedStudent.isActive ? 'bg-success' : 'bg-danger'}`}>
                          {selectedStudent.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </div>
                      <div className="col-sm-6 col-md-4">
                        <small className="text-muted d-block">Phone Number</small>
                        <div className="fw-semibold text-dark small">
                          {studentDetails?.student?.phone || 'Not provided'}
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-4">
                        <small className="text-muted d-block">Location</small>
                        <div className="fw-semibold text-dark small">
                          {studentDetails?.student?.location || 'Not provided'}
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-4">
                        <small className="text-muted d-block">Registered Date</small>
                        <div className="fw-semibold text-dark small">
                          {new Date(selectedStudent.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-8">
                        <small className="text-muted d-block">Resume Link</small>
                        {studentDetails?.student?.resumeLink ? (
                          <a
                            href={studentDetails.student.resumeLink}
                            target="_blank"
                            rel="noreferrer"
                            className="small text-primary text-decoration-none d-inline-flex align-items-center gap-1"
                          >
                            <i className="bi bi-box-arrow-up-right"></i>
                            <span className="text-truncate" style={{ maxWidth: '280px' }}>
                              {studentDetails.student.resumeLink}
                            </span>
                          </a>
                        ) : (
                          <span className="text-muted small">No resume link uploaded</span>
                        )}
                      </div>
                    </div>

                    {/* Bio */}
                    {studentDetails?.student?.bio && (
                      <div className="mb-4 p-3 bg-light rounded-3">
                        <small className="text-secondary fw-semibold d-block mb-1">About / Bio:</small>
                        <p className="small text-dark mb-0">{studentDetails.student.bio}</p>
                      </div>
                    )}

                    {/* Skills */}
                    {studentDetails?.student?.skills && studentDetails.student.skills.length > 0 && (
                      <div className="mb-4">
                        <small className="text-secondary fw-semibold d-block mb-2">Technical Skills:</small>
                        <div className="d-flex flex-wrap gap-1">
                          {studentDetails.student.skills.map((skill, i) => (
                            <span key={i} className="badge bg-primary bg-opacity-10 text-primary border">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Application History */}
                    <div className="mt-4 pt-3 border-top">
                      <h6 className="fw-bold text-dark mb-3">
                        <i className="bi bi-clock-history text-primary me-2"></i>
                        Application History ({studentDetails?.applications?.length || 0})
                      </h6>

                      {studentDetails?.applications?.length > 0 ? (
                        <div className="d-flex flex-column gap-2">
                          {studentDetails.applications.map((app) => (
                            <div
                              key={app._id}
                              className="p-3 border rounded-3 bg-white d-flex justify-content-between align-items-center"
                            >
                              <div>
                                <div className="fw-semibold text-dark small">
                                  {app.job?.title || 'Opportunity'}
                                  <span className="badge bg-light text-secondary ms-2 border text-capitalize">
                                    {app.job?.type || 'job'}
                                  </span>
                                </div>
                                <small className="text-muted">
                                  {app.recruiter?.companyName || 'Company'} • Applied{' '}
                                  {new Date(app.createdAt).toLocaleDateString()}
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
                        <p className="text-muted small mb-0">No job or internship applications submitted yet.</p>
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
      {deleteConfirmStudent && (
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
                <h5 className="fw-bold mb-2">Delete Student Account?</h5>
                <p className="text-muted small mb-4">
                  Are you sure you want to permanently delete{' '}
                  <strong>{deleteConfirmStudent.name}</strong> ({deleteConfirmStudent.email})?
                  This will also remove their associated applications to maintain database integrity.
                </p>
                <div className="d-flex gap-2 justify-content-center">
                  <button
                    type="button"
                    className="btn btn-light px-4"
                    onClick={() => setDeleteConfirmStudent(null)}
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

export default AdminStudents;
