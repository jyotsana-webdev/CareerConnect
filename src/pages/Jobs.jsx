import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../utils/api';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { DEMO_JOBS } from '../utils/demoData';

const CATEGORIES = [
  'All Categories',
  'Technology',
  'Marketing',
  'Finance',
  'Design',
  'Sales',
  'HR',
  'Operations',
  'Education',
  'Healthcare',
  'Other'
];

const EXPERIENCE_LEVELS = [
  { value: '', label: 'All Experience Levels' },
  { value: 'entry', label: 'Entry Level (0 - 2 yrs)' },
  { value: 'mid', label: 'Mid Level (2 - 5 yrs)' },
  { value: 'senior', label: 'Senior Level (5+ yrs)' }
];

// Case-insensitive keyword match across title, company, skills, description, etc.
// Every word the user typed must appear somewhere (so "react developer" works).
const matchesKeywords = (job, query) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;

  const haystack = [
    job.title,
    job.description,
    job.category,
    job.location,
    job.recruiter?.companyName,
    job.companyName,
    job.company,
    ...(Array.isArray(job.skills) ? job.skills : [])
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return words.every((w) => haystack.includes(w));
};

const matchesLocation = (job, locationQuery) => {
  const words = locationQuery.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const loc = (job.location || '').toLowerCase();
  return words.every((w) => loc.includes(w));
};

const Jobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // ---- Applied filters: the URL is the single source of truth ----
  const search = searchParams.get('search') || '';
  const location = searchParams.get('location') || '';
  const category = searchParams.get('category') || '';
  const experienceLevel = searchParams.get('experienceLevel') || '';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  // ---- What the user is currently typing (applied on Enter / Search click) ----
  const [searchInput, setSearchInput] = useState(search);
  const [locationInput, setLocationInput] = useState(location);

  // Keep the text boxes in sync when the URL changes (homepage search, back button, etc.)
  useEffect(() => {
    setSearchInput(search);
    setLocationInput(location);
  }, [search, location]);

  // Data states
  const [dbJobs, setDbJobs] = useState([]);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const hasActiveFilters = Boolean(search || location || category || experienceLevel);

  // Update some URL params at once. Empty values are removed from the URL.
  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    // Any filter change goes back to page 1 (unless we are changing the page itself)
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next);
  };

  // Fetch from database API whenever the URL filters or page change
  useEffect(() => {
    let cancelled = false;

    const fetchJobs = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.append('type', 'job');
        params.append('page', page);
        params.append('limit', 12);
        if (search.trim()) params.append('search', search.trim());
        if (location.trim()) params.append('location', location.trim());
        if (category && category !== 'All Categories') params.append('category', category);
        if (experienceLevel) params.append('experienceLevel', experienceLevel);

        const res = await API.get(`/jobs?${params.toString()}`);
        if (cancelled) return;

        if (res.data && res.data.success && Array.isArray(res.data.jobs) && res.data.jobs.length > 0) {
          setDbJobs(res.data.jobs);
          setTotalCount(res.data.total || res.data.jobs.length);
          setTotalPages(res.data.pages || 1);
          setIsDemoMode(false);
        } else if (hasActiveFilters) {
          // Zero results WITH filters: is the database really empty, or is it just no match?
          const check = await API.get('/jobs?type=job&limit=1');
          if (cancelled) return;

          const databaseHasJobs = Array.isArray(check.data?.jobs) && check.data.jobs.length > 0;
          if (databaseHasJobs) {
            // Real jobs exist, nothing matched -> show "No opportunities found"
            setDbJobs([]);
            setTotalCount(0);
            setTotalPages(1);
            setIsDemoMode(false);
          } else {
            setDbJobs([]);
            setIsDemoMode(true);
          }
        } else {
          // Database has no jobs at all -> use DEMO listings
          setDbJobs([]);
          setIsDemoMode(true);
        }
      } catch (err) {
        if (cancelled) return;
        console.warn('Backend API unavailable or database empty. Showing realistic demo jobs.');
        setDbJobs([]);
        setIsDemoMode(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchJobs();

    // If the filters change again before this request finishes, ignore its result
    return () => {
      cancelled = true;
    };
  }, [search, location, category, experienceLevel, page, hasActiveFilters]);

  // Client-side filtering for Demo Data when in Demo Mode
  const filteredDemoJobs = useMemo(() => {
    if (!isDemoMode) return [];

    return DEMO_JOBS.filter((job) => {
      // Must be job type
      if (job.type !== 'job') return false;

      // Keyword search (title, company, skills, description...)
      if (search.trim() && !matchesKeywords(job, search)) return false;

      // Location filter
      if (location.trim() && !matchesLocation(job, location)) return false;

      // Category filter
      if (category && category !== 'All Categories') {
        if (job.category?.toLowerCase() !== category.toLowerCase()) return false;
      }

      // Experience level filter
      if (experienceLevel) {
        if (job.experienceLevel !== experienceLevel) return false;
      }

      return true;
    });
  }, [isDemoMode, search, location, category, experienceLevel]);

  // Active items to display
  const jobsToDisplay = isDemoMode ? filteredDemoJobs : dbJobs;
  const currentCount = isDemoMode ? filteredDemoJobs.length : totalCount;

  // Enter key or Search button
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim(), location: locationInput.trim() });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setLocationInput('');
    setSearchParams({});
  };

  const goToPage = (n) => {
    updateParams({ page: n <= 1 ? '' : n });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '85vh', background: 'var(--light-bg)' }}>
      {/* ===== HERO / PAGE HEADER ===== */}
      <section className="page-header text-center py-5">
        <div className="container">
          <div className="d-inline-flex align-items-center justify-content-center p-3 rounded-circle mb-3" style={{ background: 'rgba(37,99,235,0.2)', width: '64px', height: '64px' }}>
            <i className="bi bi-briefcase-fill text-warning fs-2"></i>
          </div>
          <h1 className="fw-bold mb-2 text-white display-5">Browse Jobs</h1>
          <p className="lead opacity-80 mb-0" style={{ maxWidth: '650px', margin: '0 auto' }}>
            Discover full-time employment opportunities, fresh graduate openings, and engineering roles from top companies.
          </p>
        </div>
      </section>

      <div className="container py-4">
        {/* ===== DEMO MODE NOTICE (Distinguish demo from database data) ===== */}
        {isDemoMode && (
          <div className="alert alert-warning border-warning d-flex align-items-start gap-3 shadow-sm mb-4" role="alert">
            <i className="bi bi-info-circle-fill fs-4 text-warning mt-1"></i>
            <div className="flex-grow-1">
              <div className="d-flex align-items-center gap-2 mb-1">
                <strong className="text-dark">Demo Preview Mode Active</strong>
                <span className="badge bg-warning text-dark border border-dark border-opacity-10">Sample Dataset</span>
              </div>
              <p className="mb-0 text-muted small">
                The database does not have live job postings yet. Currently displaying realistic demo job opportunities for evaluation and project demonstration. Once recruiter postings are stored in MongoDB, live data will automatically replace these.
              </p>
            </div>
          </div>
        )}

        {/* ===== SEARCH & FILTER BAR ===== */}
        <div className="search-filter-bar mb-4 shadow-sm">
          <form onSubmit={handleSearchSubmit}>
            <div className="row g-3">
              {/* 1. Keyword Search */}
              <div className="col-12 col-md-4">
                <label className="form-label small fw-semibold text-muted">Job Title, Skill, or Company</label>
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0">
                    <i className="bi bi-search text-primary"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0 ps-0"
                    placeholder="e.g. React, Software Engineer, Infosys..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                  />
                </div>
              </div>

              {/* 2. Category Filter */}
              <div className="col-12 col-sm-6 col-md-3">
                <label className="form-label small fw-semibold text-muted">Category</label>
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => updateParams({ category: e.target.value })}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat === 'All Categories' ? '' : cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* 3. Experience Level Filter */}
              <div className="col-12 col-sm-6 col-md-2">
                <label className="form-label small fw-semibold text-muted">Experience</label>
                <select
                  className="form-select"
                  value={experienceLevel}
                  onChange={(e) => updateParams({ experienceLevel: e.target.value })}
                >
                  {EXPERIENCE_LEVELS.map((exp) => (
                    <option key={exp.value} value={exp.value}>
                      {exp.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* 4. Location Filter */}
              <div className="col-12 col-sm-6 col-md-2">
                <label className="form-label small fw-semibold text-muted">Location</label>
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0">
                    <i className="bi bi-geo-alt text-danger"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0 ps-0"
                    placeholder="e.g. Bengaluru, Mumbai..."
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="col-12 col-sm-6 col-md-1 d-flex align-items-end gap-1">
                <button type="submit" className="btn btn-primary w-100" title="Apply Filters">
                  <i className="bi bi-search"></i>
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={handleResetFilters}
                  title="Reset All Filters"
                >
                  <i className="bi bi-arrow-counterclockwise"></i>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* ===== RESULTS SUMMARY BAR ===== */}
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <h5 className="fw-bold mb-0 text-dark">
              Job Openings{' '}
              <span className="badge bg-primary rounded-pill ms-2">{currentCount}</span>
            </h5>
            <small className="text-muted">Showing full-time career positions</small>
          </div>

          <div className="d-flex align-items-center gap-2">
            {hasActiveFilters && (
              <button
                className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                onClick={handleResetFilters}
              >
                <i className="bi bi-x-circle"></i> Clear Active Filters
              </button>
            )}
          </div>
        </div>

        {/* ===== JOBS GRID / LISTING ===== */}
        {loading ? (
          <LoadingSpinner text="Searching jobs..." />
        ) : jobsToDisplay.length === 0 ? (
          <div className="card border-0 shadow-sm p-5 text-center my-4">
            <EmptyState
              icon="bi-briefcase"
              title="No opportunities found"
              message="No job opportunities match your current search criteria. Try clearing filters or searching with different keywords."
              action={
                <button className="btn btn-primary px-4 mt-2" onClick={handleResetFilters}>
                  <i className="bi bi-arrow-counterclockwise me-2"></i>Reset All Filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="row g-4">
            {jobsToDisplay.map((job) => (
              <div className="col-12 col-md-6 col-lg-4" key={job._id}>
                <JobCard job={job} showApplyBtn={true} />
              </div>
            ))}
          </div>
        )}

        {/* ===== PAGINATION (For Database Mode) ===== */}
        {!isDemoMode && totalPages > 1 && (
          <nav className="mt-5" aria-label="Job listings pagination">
            <ul className="pagination justify-content-center">
              <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => goToPage(Math.max(1, page - 1))}>
                  <i className="bi bi-chevron-left"></i> Previous
                </button>
              </li>
              {[...Array(totalPages)].map((_, i) => (
                <li key={i + 1} className={`page-item ${page === i + 1 ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => goToPage(i + 1)}>
                    {i + 1}
                  </button>
                </li>
              ))}
              <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => goToPage(Math.min(totalPages, page + 1))}>
                  Next <i className="bi bi-chevron-right"></i>
                </button>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
};

export default Jobs;