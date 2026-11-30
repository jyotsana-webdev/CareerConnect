import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../utils/api';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { DEMO_INTERNSHIPS } from '../utils/demoData';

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

const DURATION_OPTIONS = [
  { value: '', label: 'All Durations' },
  { value: '2 Months', label: '1 - 2 Months' },
  { value: '3 Months', label: '3 Months' },
  { value: '6 Months', label: '6 Months' }
];

// Case-insensitive keyword match across title, company, skills, description, etc.
// Every word the user typed must appear somewhere (so "web developer" works).
const matchesKeywords = (item, query) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;

  const haystack = [
    item.title,
    item.description,
    item.category,
    item.location,
    item.recruiter?.companyName,
    item.companyName,
    item.company,
    ...(Array.isArray(item.skills) ? item.skills : [])
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return words.every((w) => haystack.includes(w));
};

const matchesLocation = (item, locationQuery) => {
  const words = locationQuery.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const loc = (item.location || '').toLowerCase();
  return words.every((w) => loc.includes(w));
};

const Internships = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // ---- Applied filters: the URL is the single source of truth ----
  const search = searchParams.get('search') || '';
  const location = searchParams.get('location') || '';
  const category = searchParams.get('category') || '';
  const duration = searchParams.get('duration') || '';
  const isRemote = searchParams.get('remote') === 'true';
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
  const [dbInternships, setDbInternships] = useState([]);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const hasActiveFilters = Boolean(search || location || category || duration || isRemote);

  // Update some URL params at once. Empty values are removed from the URL.
  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined || value === false) {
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

    const fetchInternships = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.append('type', 'internship');
        params.append('page', page);
        params.append('limit', 12);
        if (search.trim()) params.append('search', search.trim());
        if (location.trim()) params.append('location', location.trim());
        if (category && category !== 'All Categories') params.append('category', category);
        if (duration) params.append('duration', duration);
        if (isRemote) params.append('isRemote', 'true');

        const res = await API.get(`/jobs?${params.toString()}`);
        if (cancelled) return;

        if (res.data && res.data.success && Array.isArray(res.data.jobs) && res.data.jobs.length > 0) {
          setDbInternships(res.data.jobs);
          setTotalCount(res.data.total || res.data.jobs.length);
          setTotalPages(res.data.pages || 1);
          setIsDemoMode(false);
        } else if (hasActiveFilters) {
          // Zero results WITH filters: is the database really empty, or is it just no match?
          const check = await API.get('/jobs?type=internship&limit=1');
          if (cancelled) return;

          const databaseHasInternships = Array.isArray(check.data?.jobs) && check.data.jobs.length > 0;
          if (databaseHasInternships) {
            // Real internships exist, nothing matched -> show "No opportunities found"
            setDbInternships([]);
            setTotalCount(0);
            setTotalPages(1);
            setIsDemoMode(false);
          } else {
            setDbInternships([]);
            setIsDemoMode(true);
          }
        } else {
          // Database has no internships at all -> use DEMO listings
          setDbInternships([]);
          setIsDemoMode(true);
        }
      } catch (err) {
        if (cancelled) return;
        console.warn('Backend API unavailable or database empty. Showing realistic demo internships.');
        setDbInternships([]);
        setIsDemoMode(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchInternships();

    // If the filters change again before this request finishes, ignore its result
    return () => {
      cancelled = true;
    };
  }, [search, location, category, duration, isRemote, page, hasActiveFilters]);

  // Client-side filtering for Demo Data when in Demo Mode
  const filteredDemoInternships = useMemo(() => {
    if (!isDemoMode) return [];

    return DEMO_INTERNSHIPS.filter((item) => {
      // Must be internship
      if (item.type !== 'internship') return false;

      // Keyword search (title, company, skills, description...)
      if (search.trim() && !matchesKeywords(item, search)) return false;

      // Location filter
      if (location.trim() && !matchesLocation(item, location)) return false;

      // Category filter
      if (category && category !== 'All Categories') {
        if (item.category?.toLowerCase() !== category.toLowerCase()) return false;
      }

      // Duration filter
      if (duration) {
        if (!item.duration?.toLowerCase().includes(duration.toLowerCase())) return false;
      }

      // Remote filter
      if (isRemote && !item.isRemote) {
        return false;
      }

      return true;
    });
  }, [isDemoMode, search, location, category, duration, isRemote]);

  // Active items to display
  const internshipsToDisplay = isDemoMode ? filteredDemoInternships : dbInternships;
  const currentCount = isDemoMode ? filteredDemoInternships.length : totalCount;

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
          <div className="d-inline-flex align-items-center justify-content-center p-3 rounded-circle mb-3" style={{ background: 'rgba(16,185,129,0.2)', width: '64px', height: '64px' }}>
            <i className="bi bi-mortarboard-fill text-warning fs-2"></i>
          </div>
          <h1 className="fw-bold mb-2 text-white display-5">Browse Internships</h1>
          <p className="lead opacity-80 mb-0" style={{ maxWidth: '650px', margin: '0 auto' }}>
            Kickstart your career with high-impact summer, semester, and industrial internships featuring hands-on mentorship and stipends.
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
                The database does not have live internship postings yet. Currently displaying realistic demo internship opportunities for evaluation and project demonstration. Once recruiter postings are stored in MongoDB, live data will automatically replace these.
              </p>
            </div>
          </div>
        )}

        {/* ===== SEARCH & FILTER BAR ===== */}
        <div className="search-filter-bar mb-4 shadow-sm">
          <form onSubmit={handleSearchSubmit}>
            <div className="row g-3 align-items-end">
              {/* 1. Keyword Search */}
              <div className="col-12 col-md-3">
                <label className="form-label small fw-semibold text-muted">Role, Skill, or Company</label>
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0">
                    <i className="bi bi-search text-success"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0 ps-0"
                    placeholder="e.g. Flutter, Web Dev, Python..."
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

              {/* 3. Duration Filter */}
              <div className="col-12 col-sm-6 col-md-2">
                <label className="form-label small fw-semibold text-muted">Internship Duration</label>
                <select
                  className="form-select"
                  value={duration}
                  onChange={(e) => updateParams({ duration: e.target.value })}
                >
                  {DURATION_OPTIONS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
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
                    placeholder="e.g. Pune, Delhi..."
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                  />
                </div>
              </div>

              {/* 5. Remote Filter & Buttons */}
              <div className="col-12 col-sm-6 col-md-2 d-flex flex-column justify-content-end">
                <div className="form-check mb-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="remoteInternshipCheck"
                    checked={isRemote}
                    onChange={(e) => updateParams({ remote: e.target.checked ? 'true' : '' })}
                  />
                  <label className="form-check-label small fw-semibold text-dark" htmlFor="remoteInternshipCheck">
                    <i className="bi bi-wifi me-1 text-success"></i>Remote Only
                  </label>
                </div>

                <div className="d-flex gap-1">
                  <button type="submit" className="btn btn-success flex-grow-1" title="Apply Filters">
                    <i className="bi bi-search me-1"></i>Search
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
            </div>
          </form>
        </div>

        {/* ===== RESULTS SUMMARY BAR ===== */}
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <h5 className="fw-bold mb-0 text-dark">
              Internship Opportunities{' '}
              <span className="badge bg-success rounded-pill ms-2">{currentCount}</span>
            </h5>
            <small className="text-muted">Showing campus & industrial internships</small>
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

        {/* ===== INTERNSHIPS GRID / LISTING ===== */}
        {loading ? (
          <LoadingSpinner text="Searching internships..." />
        ) : internshipsToDisplay.length === 0 ? (
          <div className="card border-0 shadow-sm p-5 text-center my-4">
            <EmptyState
              icon="bi-mortarboard"
              title="No opportunities found"
              message="No internship openings match your current filters. Try clearing some filters or searching for different domains."
              action={
                <button className="btn btn-success px-4 mt-2" onClick={handleResetFilters}>
                  <i className="bi bi-arrow-counterclockwise me-2"></i>Reset All Filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="row g-4">
            {internshipsToDisplay.map((internship) => (
              <div className="col-12 col-md-6 col-lg-4" key={internship._id}>
                <JobCard job={internship} showApplyBtn={true} />
              </div>
            ))}
          </div>
        )}

        {/* ===== PAGINATION (For Database Mode) ===== */}
        {!isDemoMode && totalPages > 1 && (
          <nav className="mt-5" aria-label="Internship listings pagination">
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

export default Internships;