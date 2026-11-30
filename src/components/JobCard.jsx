import { Link } from 'react-router-dom';

const JobCard = ({ job, showApplyBtn = true }) => {
  const isInternship = job.type === 'internship';

  // Format compensation
  const compensation = isInternship
    ? job.stipend || 'Stipend Unspecified'
    : job.salaryMin && job.salaryMax
    ? `₹${job.salaryMin.toLocaleString('en-IN')} - ₹${job.salaryMax.toLocaleString('en-IN')} /yr`
    : job.salaryMin
    ? `₹${job.salaryMin.toLocaleString('en-IN')}+ /yr`
    : 'Salary Disclosed on Application';

  const company = job.recruiter?.companyName || job.recruiter?.name || 'Partner Company';
  const logoLetter = company.charAt(0).toUpperCase();

  return (
    <div className="card job-card h-100 border-0 shadow-sm d-flex flex-column">
      <div className="card-body d-flex flex-column p-4">
        {/* Top Badges */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="d-flex align-items-center gap-2">
            <span className={`badge ${isInternship ? 'bg-success' : 'bg-primary'}`}>
              <i className={`bi ${isInternship ? 'bi-mortarboard' : 'bi-briefcase'} me-1`}></i>
              {isInternship ? 'Internship' : 'Full-time Job'}
            </span>

            {/* Clearly distinguish demo data from database data */}
            {job.isDemo ? (
              <span className="badge bg-warning text-dark border border-warning" title="Sample preview opportunity for demonstration">
                <i className="bi bi-stars me-1"></i>Demo Listing
              </span>
            ) : (
              <span className="badge bg-light text-success border border-success" title="Verified posting from database">
                <i className="bi bi-patch-check-fill me-1"></i>Verified
              </span>
            )}
          </div>

          {job.isRemote && (
            <span className="badge bg-info bg-opacity-10 text-info border border-info border-opacity-25">
              <i className="bi bi-wifi me-1"></i>Remote
            </span>
          )}
        </div>

        {/* Header & Logo */}
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div className="flex-grow-1 pe-2">
            <h5 className="card-title fw-bold mb-1 text-dark" style={{ lineHeight: '1.3' }}>
              {job.title}
            </h5>
            <p className="text-muted small mb-0 fw-semibold">
              <i className="bi bi-building me-1 text-primary"></i>
              {company}
            </p>
          </div>
          <div className="company-logo flex-shrink-0" style={{ background: isInternship ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>
            {logoLetter}
          </div>
        </div>

        {/* Highlights Meta Bar */}
        <div className="d-flex flex-wrap gap-2 mb-3">
          <span className="meta-badge">
            <i className="bi bi-geo-alt me-1 text-danger"></i>
            {job.location}
          </span>

          {isInternship && job.duration && (
            <span className="meta-badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#047857' }}>
              <i className="bi bi-calendar-range me-1"></i>
              Duration: {job.duration}
            </span>
          )}

          {!isInternship && job.experienceLevel && job.experienceLevel !== 'any' && (
            <span className="meta-badge">
              <i className="bi bi-graph-up me-1 text-primary"></i>
              {job.experienceLevel.charAt(0).toUpperCase() + job.experienceLevel.slice(1)} Level
            </span>
          )}

          {!isInternship && (
            <span className="meta-badge" style={{ background: 'rgba(37, 99, 235, 0.08)', color: '#1d4ed8' }}>
              <i className="bi bi-clock me-1"></i>Full-time
            </span>
          )}
        </div>

        {/* Compensation Highlight */}
        <div className="p-2 px-3 rounded-3 mb-3" style={{ background: isInternship ? 'rgba(16, 185, 129, 0.08)' : 'rgba(37, 99, 235, 0.06)' }}>
          <span className="small text-muted d-block" style={{ fontSize: '0.75rem' }}>
            {isInternship ? 'Stipend' : 'Annual CTC / Salary'}
          </span>
          <span className={`fw-bold ${isInternship ? 'text-success' : 'text-primary'}`}>
            <i className="bi bi-currency-rupee me-1"></i>
            {compensation}
          </span>
        </div>

        {/* Short Description */}
        <p
          className="text-muted small flex-grow-1 mb-3"
          style={{
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            minHeight: '2.4rem'
          }}
        >
          {job.description}
        </p>

        {/* Skills Tag Pills */}
        {job.skills?.length > 0 && (
          <div className="d-flex flex-wrap gap-1 mb-3">
            {job.skills.slice(0, 3).map((skill, i) => (
              <span key={i} className="badge bg-light text-secondary border small">
                {skill}
              </span>
            ))}
            {job.skills.length > 3 && (
              <span className="badge bg-light text-muted border small">
                +{job.skills.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Footer with Apply CTA */}
        <div className="d-flex justify-content-between align-items-center mt-auto pt-3 border-top">
          <span className="text-muted small">
            <i className="bi bi-calendar3 me-1"></i>
            {job.createdAt ? new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Recently'}
          </span>

          {showApplyBtn && (
            <Link
              to={`/jobs/${job._id}`}
              className={`btn btn-sm px-3 fw-semibold ${isInternship ? 'btn-success' : 'btn-primary'}`}
            >
              Apply <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobCard;
