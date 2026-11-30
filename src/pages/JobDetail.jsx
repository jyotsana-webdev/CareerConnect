import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { DEMO_JOBS, DEMO_INTERNSHIPS } from '../utils/demoData';

// Turns whatever `skills` arrives as (demo data, API/MongoDB) into a clean array of
// non-empty display strings. Handles: ['React'], [{ name: 'React' }], 'React, Node'.
const SKILL_LABEL_KEYS = ['name', 'skill', 'title', 'label', 'value'];

const normalizeSkills = (skills) => {
  const list = typeof skills === 'string' ? skills.split(',') : skills;
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => {
      if (typeof item === 'string' || typeof item === 'number') return String(item);
      if (item && typeof item === 'object') {
        const key = SKILL_LABEL_KEYS.find((k) => typeof item[k] === 'string');
        return key ? item[key] : '';
      }
      return '';
    })
    .map((label) => label.trim())
    .filter(Boolean);
};

// Explicit solid colours: light-blue tint + dark-blue text (~8:1 contrast). This does not
// depend on Bootstrap's bg-opacity / text-primary utilities, which resolved to the same
// blue for both background and text and hid the label.
const skillBadgeStyle = {
  backgroundColor: '#e7f1ff',
  color: '#084298',
  border: '1px solid #b6d4fe',
  whiteSpace: 'normal',      // let long skill names wrap on small screens
  maxWidth: '100%',
  overflowWrap: 'anywhere',
};

const JobDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [existingApp, setExistingApp] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeLink, setResumeLink] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await API.get(`/jobs/${id}`);
        setJob(data.job);
        setResumeLink(user?.resumeLink || '');
      } catch {
        // Fallback: search demo data
        const demoMatch = [...DEMO_JOBS, ...DEMO_INTERNSHIPS].find((item) => item._id === id);
        if (demoMatch) {
          setJob(demoMatch);
          setResumeLink(user?.resumeLink || '');
        } else {
          navigate('/jobs');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id, navigate, user]);

  useEffect(() => {
    if (user?.role === 'student' && id) {
      if (id.startsWith('demo-')) {
        // Check local storage for demo application status
        const demoApplied = localStorage.getItem(`applied_${id}`);
        if (demoApplied) {
          setHasApplied(true);
          setExistingApp({ status: 'pending' });
        }
        return;
      }
      API.get(`/applications/check/${id}`)
        .then(({ data }) => {
          setHasApplied(data.hasApplied);
          setExistingApp(data.application);
        })
        .catch(() => {});
    }
  }, [user, id]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    setError('');
    setSuccess('');

    if (job?.isDemo) {
      setTimeout(() => {
        setSuccess('🎉 Demo application submitted successfully! (In live database mode, this is saved to MongoDB).');
        setHasApplied(true);
        setShowModal(false);
        setApplying(false);
        localStorage.setItem(`applied_${id}`, 'true');
      }, 500);
      return;
    }

    try {
      await API.post('/applications', { jobId: id, coverLetter, resumeLink });
      setSuccess('🎉 Application submitted successfully!');
      setHasApplied(true);
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;
  if (!job) return null;

  const salary =
    job.type === 'internship'
      ? job.stipend ? `Stipend: ${job.stipend}` : 'Stipend not specified'
      : job.salaryMin && job.salaryMax
      ? `₹${job.salaryMin.toLocaleString()} - ₹${job.salaryMax.toLocaleString()} per year`
      : 'Salary not disclosed';

  const skills = normalizeSkills(job.skills);

  return (
    <div style={{ background: 'var(--light-bg)', minHeight: '80vh' }}>
      {/* Header */}
      <section className="page-header py-4">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-3">
              <li className="breadcrumb-item"><Link to="/" className="text-warning">Home</Link></li>
              <li className="breadcrumb-item"><Link to={job.type === 'job' ? '/jobs' : '/internships'} className="text-warning">{job.type === 'job' ? 'Jobs' : 'Internships'}</Link></li>
              <li className="breadcrumb-item active text-white opacity-70">{job.title}</li>
            </ol>
          </nav>
        </div>
      </section>

      <div className="container py-4">
        {success && <div className="alert alert-success mb-3"><i className="bi bi-check-circle me-2"></i>{success}</div>}
        {error && <div className="alert alert-danger mb-3"><i className="bi bi-exclamation-circle me-2"></i>{error}</div>}

        <div className="row g-4">
          {/* Main Content */}
          <div className="col-lg-8">
            {/* Job Header Card */}
            <div className="job-detail-header">
              <div className="d-flex gap-4 align-items-start">
                <div className="company-logo" style={{ width: '64px', height: '64px', fontSize: '1.6rem', borderRadius: '14px' }}>
                  {(job.recruiter?.companyName || job.recruiter?.name || 'C').charAt(0)}
                </div>
                <div className="flex-grow-1">
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    <span className={`badge ${job.type === 'job' ? 'bg-primary' : 'bg-success'}`}>
                      {job.type === 'job' ? 'Full-time Job' : 'Internship'}
                    </span>
                    {job.isDemo ? (
                      <span className="badge bg-warning text-dark border border-warning">
                        <i className="bi bi-stars me-1"></i>Demo Opportunity
                      </span>
                    ) : (
                      <span className="badge bg-light text-success border border-success">
                        <i className="bi bi-patch-check-fill me-1"></i>Verified Opportunity
                      </span>
                    )}
                    {job.isRemote && <span className="badge bg-info">Remote</span>}
                  </div>
                  <h1 className="h3 fw-bold mb-1">{job.title}</h1>
                  <p className="text-muted mb-3 fw-semibold">
                    {job.recruiter?.companyName || job.recruiter?.name}
                  </p>
                  <div className="d-flex flex-wrap gap-3 text-muted small">
                    <span><i className="bi bi-geo-alt-fill me-1 text-primary"></i>{job.location}</span>
                    <span><i className="bi bi-currency-rupee me-1 text-primary"></i>{salary}</span>
                    <span><i className="bi bi-people-fill me-1 text-primary"></i>{job.openings || 1} Opening(s)</span>
                    {job.duration && <span><i className="bi bi-calendar-range me-1 text-primary"></i>{job.duration}</span>}
                    {job.deadline && <span><i className="bi bi-clock me-1 text-primary"></i>Deadline: {new Date(job.deadline).toLocaleDateString('en-IN')}</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body p-4">
                <h5 className="fw-bold mb-3"><i className="bi bi-file-text-fill text-primary me-2"></i>Job Description</h5>
                <p className="text-muted" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8' }}>{job.description}</p>
              </div>
            </div>

            {/* Requirements */}
            {job.requirements?.length > 0 && (
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">
                  <h5 className="fw-bold mb-3"><i className="bi bi-check2-square text-primary me-2"></i>Requirements</h5>
                  <ul className="list-unstyled">
                    {job.requirements.map((r, i) => (
                      <li key={i} className="d-flex gap-2 mb-2 text-muted">
                        <i className="bi bi-arrow-right-circle-fill text-primary mt-1"></i>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Responsibilities */}
            {job.responsibilities?.length > 0 && (
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">
                  <h5 className="fw-bold mb-3"><i className="bi bi-list-task text-primary me-2"></i>Responsibilities</h5>
                  <ul className="list-unstyled">
                    {job.responsibilities.map((r, i) => (
                      <li key={i} className="d-flex gap-2 mb-2 text-muted">
                        <i className="bi bi-arrow-right-circle-fill text-primary mt-1"></i>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Skills */}
            {skills.length > 0 && (
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">
                  <h5 className="fw-bold mb-3"><i className="bi bi-tools text-primary me-2"></i>Required Skills</h5>
                  <div className="d-flex flex-wrap gap-2">
                    {skills.map((skill, i) => (
                      <span key={`${skill}-${i}`} className="badge px-3 py-2" style={skillBadgeStyle}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            {/* Apply Card */}
            <div className="card border-0 shadow-sm mb-4 position-sticky" style={{ top: '90px' }}>
              <div className="card-body p-4">
                {!user ? (
                  <>
                    <h6 className="fw-bold mb-3">Want to Apply?</h6>
                    <p className="text-muted small mb-3">Create an account or login to apply for this {job.type}.</p>
                    <Link to="/register" className="btn btn-primary w-100 mb-2">
                      <i className="bi bi-person-plus me-2"></i>Register Now
                    </Link>
                    <Link to="/login" className="btn btn-outline-primary w-100">
                      <i className="bi bi-box-arrow-in-right me-2"></i>Login
                    </Link>
                  </>
                ) : user.role === 'student' ? (
                  <>
                    {hasApplied ? (
                      <>
                        <div className="alert alert-success p-3 mb-3">
                          <i className="bi bi-check-circle-fill me-2"></i>
                          You have already applied!
                        </div>
                        {existingApp && (
                          <div className="d-flex align-items-center gap-2">
                            <span className="text-muted small">Status:</span>
                            <StatusBadge status={existingApp.status} />
                          </div>
                        )}
                        <Link to="/student/applications" className="btn btn-outline-primary w-100 mt-3">
                          <i className="bi bi-eye me-2"></i>View My Applications
                        </Link>
                      </>
                    ) : (
                      <>
                        <h6 className="fw-bold mb-3">Apply for this {job.type === 'job' ? 'Job' : 'Internship'}</h6>
                        <p className="text-muted small mb-3">Your profile information will be shared with the recruiter.</p>
                        <button
                          className="btn btn-primary w-100 py-2"
                          onClick={() => setShowModal(true)}
                          disabled={!job.isActive}
                        >
                          <i className="bi bi-send-fill me-2"></i>
                          {job.isActive ? 'Apply Now' : 'Position Closed'}
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <div className="text-center py-2">
                    <i className="bi bi-info-circle text-info fs-4 mb-2 d-block"></i>
                    <small className="text-muted">Only students can apply for jobs.</small>
                  </div>
                )}
              </div>
            </div>

            {/* Company Info */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body p-4">
                <h6 className="fw-bold mb-3"><i className="bi bi-building me-2 text-primary"></i>Company Info</h6>
                <div className="mb-2">
                  <strong className="small">{job.recruiter?.companyName || job.recruiter?.name}</strong>
                </div>
                {job.recruiter?.industry && <p className="text-muted small mb-1"><i className="bi bi-tag me-1"></i>{job.recruiter.industry}</p>}
                {job.recruiter?.companyLocation && <p className="text-muted small mb-1"><i className="bi bi-geo-alt me-1"></i>{job.recruiter.companyLocation}</p>}
                {job.recruiter?.companySize && <p className="text-muted small mb-1"><i className="bi bi-people me-1"></i>{job.recruiter.companySize} employees</p>}
                {job.recruiter?.companyDescription && <p className="text-muted small mt-2">{job.recruiter.companyDescription}</p>}
                {job.recruiter?.companyWebsite && (
                  <a href={job.recruiter.companyWebsite} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-primary mt-2">
                    <i className="bi bi-globe me-1"></i>Visit Website
                  </a>
                )}
              </div>
            </div>

            {/* Job Meta */}
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h6 className="fw-bold mb-3"><i className="bi bi-info-circle me-2 text-primary"></i>Job Details</h6>
                <table className="table table-borderless small mb-0">
                  <tbody>
                    <tr><td className="text-muted ps-0">Type</td><td className="fw-semibold text-capitalize">{job.type}</td></tr>
                    <tr><td className="text-muted ps-0">Category</td><td className="fw-semibold">{job.category}</td></tr>
                    <tr><td className="text-muted ps-0">Experience</td><td className="fw-semibold text-capitalize">{job.experienceLevel || 'Any'}</td></tr>
                    <tr><td className="text-muted ps-0">Openings</td><td className="fw-semibold">{job.openings || 1}</td></tr>
                    <tr><td className="text-muted ps-0">Posted</td><td className="fw-semibold">{new Date(job.createdAt).toLocaleDateString('en-IN')}</td></tr>
                    {job.deadline && <tr><td className="text-muted ps-0">Deadline</td><td className="fw-semibold text-danger">{new Date(job.deadline).toLocaleDateString('en-IN')}</td></tr>}
                    <tr><td className="text-muted ps-0">Applications</td><td className="fw-semibold">{job.applicationCount || 0}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Apply for {job.title}</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleApply}>
                <div className="modal-body p-4">
                  {error && <div className="alert alert-danger">{error}</div>}
                  <div className="mb-3">
                    <label className="form-label">Resume Link (optional)</label>
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://drive.google.com/your-resume"
                      value={resumeLink}
                      onChange={(e) => setResumeLink(e.target.value)}
                    />
                    <div className="form-text">Link to your resume on Google Drive, Dropbox, etc.</div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Cover Letter (optional)</label>
                    <textarea
                      className="form-control"
                      rows={5}
                      placeholder="Tell the recruiter why you're a great fit for this role..."
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      maxLength={2000}
                    />
                    <div className="form-text">{coverLetter.length}/2000 characters</div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={applying}>
                    {applying ? <><span className="spinner-border spinner-border-sm me-2"></span>Submitting...</> : <><i className="bi bi-send-fill me-2"></i>Submit Application</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetail;