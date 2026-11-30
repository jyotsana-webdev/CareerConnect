import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { DEMO_JOBS, DEMO_INTERNSHIPS } from '../utils/demoData';

// Popular searches: each one knows which listing page it belongs to
const POPULAR_SEARCHES = [
  { label: 'Software Engineer', type: 'jobs' },
  { label: 'Data Analyst', type: 'jobs' },
  { label: 'Marketing Intern', type: 'internships' },
  { label: 'Full Stack Developer', type: 'jobs' },
];

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [locationTerm, setLocationTerm] = useState('');
  const [searchType, setSearchType] = useState('jobs'); // 'jobs' | 'internships'
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ jobs: 0, internships: 0, students: 0, recruiters: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await API.get('/jobs/featured');
        if (data.jobs && data.jobs.length > 0) {
          setFeaturedJobs(data.jobs);
        } else {
          // Fallback to top demo opportunities if DB is empty
          setFeaturedJobs([...DEMO_JOBS.slice(0, 3), ...DEMO_INTERNSHIPS.slice(0, 3)]);
        }
      } catch (err) {
        // Fallback to demo opportunities on offline / no DB
        setFeaturedJobs([...DEMO_JOBS.slice(0, 3), ...DEMO_INTERNSHIPS.slice(0, 3)]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    // Fetch stats if available
    API.get('/jobs?limit=1&type=job')
      .then(({ data }) => {
        setStats(prev => ({ ...prev, jobs: data.total || 0 }));
      })
      .catch(() => {});
    API.get('/jobs?limit=1&type=internship')
      .then(({ data }) => {
        setStats(prev => ({ ...prev, internships: data.total || 0 }));
      })
      .catch(() => {});
  }, []);

  // Build the URL and go to the right listing page
  const goToSearch = (keyword, loc, type) => {
    const params = new URLSearchParams();
    if (keyword && keyword.trim()) params.set('search', keyword.trim());
    if (loc && loc.trim()) params.set('location', loc.trim());

    // If the user typed "intern", send them to internships automatically
    const finalType = /intern/i.test(keyword || '') ? 'internships' : type;

    const query = params.toString();
    navigate(`/${finalType}${query ? `?${query}` : ''}`);
  };

  // Runs on Enter key AND on Search button click (both submit the form)
  const handleSearch = (e) => {
    e.preventDefault();
    goToSearch(searchTerm, locationTerm, searchType);
  };

  const featuredJobsList = featuredJobs.filter(j => j.type === 'job').slice(0, 3);
  const featuredInternshipsList = featuredJobs.filter(j => j.type === 'internship').slice(0, 3);

  return (
    <>
      {/* ===== HERO SECTION ===== */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <span className="badge bg-warning text-dark mb-3 fs-6 fw-semibold px-3 py-2">
                <i className="bi bi-lightning-fill me-2"></i>India's #1 Campus Job Portal
              </span>
              <h1 className="hero-title">
                Find Your Dream<br/>
                <span className="text-warning">Job & Internship</span><br/>
                Opportunity
              </h1>
              <p className="lead opacity-80 mb-4" style={{ maxWidth: '540px' }}>
                Connect with top companies hiring freshers and experienced professionals.
                Discover thousands of opportunities tailored for you.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="mb-4">
                <div className="hero-search-box">
                  <i className="bi bi-search text-muted fs-5"></i>
                  <input
                    type="text"
                    placeholder="Job title, skill, or company..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ minWidth: 0 }}
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={locationTerm}
                    onChange={(e) => setLocationTerm(e.target.value)}
                    style={{ minWidth: 0, maxWidth: '130px', borderLeft: '1px solid #dee2e6', paddingLeft: '10px' }}
                  />
                  <select
                    value={searchType}
                    onChange={(e) => setSearchType(e.target.value)}
                    aria-label="Search in jobs or internships"
                    style={{ border: 'none', background: 'transparent', outline: 'none', color: '#6c757d', minWidth: 0 }}
                  >
                    <option value="jobs">Jobs</option>
                    <option value="internships">Internships</option>
                  </select>
                  <button type="submit" className="btn btn-primary px-4 py-2 rounded-pill fw-semibold">
                    Search
                  </button>
                </div>
              </form>

              {/* Quick Links */}
              <div className="d-flex flex-wrap gap-2">
                <span className="text-white opacity-70 small">Popular:</span>
                {POPULAR_SEARCHES.map(p => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => goToSearch(p.label, '', p.type)}
                    className="btn btn-sm btn-outline-light rounded-pill"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-lg-5 d-none d-lg-block text-center">
              <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '24px', padding: '2.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                <i className="bi bi-briefcase-fill" style={{ fontSize: '5rem', color: 'var(--accent)' }}></i>
                <div className="mt-3 hero-stats justify-content-center">
                  <div className="hero-stat-item">
                    <span className="hero-stat-num">{stats.jobs || '100'}+</span>
                    <span className="hero-stat-label">Jobs</span>
                  </div>
                  <div className="hero-stat-item">
                    <span className="hero-stat-num">{stats.internships || '50'}+</span>
                    <span className="hero-stat-label">Internships</span>
                  </div>
                  <div className="hero-stat-item">
                    <span className="hero-stat-num">{stats.students || '500+'}</span>
                    <span className="hero-stat-label">{stats.students ? 'Students' : 'Students (Demo Goal)'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section className="stats-section">
        <div className="container">
          <div className="row g-4 text-center">
            {[
              { num: stats.jobs ? `${stats.jobs}+` : '100+', label: stats.jobs ? 'Active Jobs' : 'Active Jobs (Demo)', icon: 'bi-briefcase-fill' },
              { num: stats.internships ? `${stats.internships}+` : '50+', label: stats.internships ? 'Internships' : 'Internships (Demo)', icon: 'bi-mortarboard-fill' },
              { num: stats.students ? `${stats.students}+` : '500+', label: stats.students ? 'Students Registered' : 'Students (Demo Metric)', icon: 'bi-people-fill' },
              { num: stats.recruiters ? `${stats.recruiters}+` : '50+', label: stats.recruiters ? 'Companies Hiring' : 'Companies (Demo Metric)', icon: 'bi-building-fill' },
            ].map((s, i) => (
              <div className="col-6 col-md-3" key={i}>
                <div className="stat-card-counter">
                  <i className={`bi ${s.icon} mb-2`} style={{ fontSize: '2rem', color: 'rgba(255,255,255,0.5)' }}></i>
                  <span className="stat-num d-block">{s.num}</span>
                  <span className="stat-label">{s.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED JOBS ===== */}
      <section className="section-padding" style={{ background: 'white' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-label">Opportunities</span>
            <h2>Latest Jobs & Internships</h2>
            <p>Hand-picked opportunities from top companies hiring right now</p>
            <div className="section-divider"></div>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading opportunities..." />
          ) : featuredJobs.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-briefcase text-muted" style={{ fontSize: '3rem' }}></i>
              <p className="text-muted mt-3">No listings yet. Check back soon!</p>
            </div>
          ) : (
            <div className="row g-4">
              {featuredJobs.slice(0, 6).map((job) => (
                <div className="col-md-6 col-lg-4" key={job._id}>
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-5">
            <Link to="/jobs" className="btn btn-primary me-3 px-4">
              <i className="bi bi-briefcase me-2"></i>View All Jobs
            </Link>
            <Link to="/internships" className="btn btn-outline-primary px-4">
              <i className="bi bi-mortarboard me-2"></i>Browse Internships
            </Link>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="section-padding" style={{ background: 'var(--light-bg)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-label">Process</span>
            <h2>How CareerConnect Works</h2>
            <p>Get started in just 3 simple steps</p>
            <div className="section-divider"></div>
          </div>

          <div className="row g-4">
            {[
              { step: '1', icon: 'bi-person-plus-fill', title: 'Create Your Profile', desc: 'Register as a student or recruiter and complete your profile with skills, experience, and education.', color: '#2563eb' },
              { step: '2', icon: 'bi-search-heart-fill', title: 'Find Opportunities', desc: 'Browse thousands of jobs and internships. Use smart filters to find the perfect match for your skills.', color: '#10b981' },
              { step: '3', icon: 'bi-send-check-fill', title: 'Apply & Track', desc: 'Apply with one click and track your application status in real-time from your personal dashboard.', color: '#f59e0b' },
            ].map((step, i) => (
              <div className="col-md-4" key={i}>
                <div className="feature-card">
                  <div className="step-number" style={{ background: step.color }}>{step.step}</div>
                  <div className="feature-icon" style={{ background: `rgba(${step.color === '#2563eb' ? '37,99,235' : step.color === '#10b981' ? '16,185,129' : '245,158,11'},0.1)`, color: step.color }}>
                    <i className={`bi ${step.icon}`}></i>
                  </div>
                  <h5 className="fw-bold">{step.title}</h5>
                  <p className="text-muted">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES / BENEFITS ===== */}
      <section className="section-padding" style={{ background: 'white' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-label">Benefits</span>
            <h2>Why Choose CareerConnect?</h2>
            <p>Everything you need to accelerate your career journey</p>
            <div className="section-divider"></div>
          </div>

          <div className="row g-4">
            {[
              { icon: 'bi-shield-check-fill', title: 'Verified Listings', desc: 'Every job and internship is from a verified recruiter account.' },
              { icon: 'bi-lightning-charge-fill', title: 'One-Click Apply', desc: 'Apply to multiple opportunities in seconds with your saved profile.' },
              { icon: 'bi-graph-up-arrow', title: 'Track Applications', desc: 'Monitor your application status in real-time from your dashboard.' },
              { icon: 'bi-filter-circle-fill', title: 'Smart Filters', desc: 'Filter by location, type, salary, experience, and more.' },
              { icon: 'bi-building-fill', title: 'Top Companies', desc: 'Connect with leading companies and startups across all industries.' },
              { icon: 'bi-award-fill', title: 'Campus Focused', desc: 'Specifically designed for MCA, B.Tech, MBA, and other graduates.' },
            ].map((f, i) => (
              <div className="col-sm-6 col-lg-4" key={i}>
                <div className="feature-card">
                  <div className="feature-icon"><i className={`bi ${f.icon}`}></i></div>
                  <h6 className="fw-bold">{f.title}</h6>
                  <p className="text-muted small mb-0">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="cta-section">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-7 text-center">
              <span className="section-label" style={{ background: 'rgba(245,158,11,0.2)', color: 'var(--accent)' }}>
                Get Started Today
              </span>
              <h2 className="fw-bold mb-3 mt-2" style={{ fontSize: '2rem' }}>
                Ready to Launch Your Career?
              </h2>
              <p className="opacity-80 mb-4">
                Join thousands of students who found their dream jobs through CareerConnect.
                Register now — it's completely free!
              </p>
              <div className="d-flex gap-3 justify-content-center flex-wrap">
                <Link to="/register" className="btn btn-warning btn-lg fw-bold px-5">
                  <i className="bi bi-rocket-takeoff-fill me-2"></i>Get Started Free
                </Link>
                <Link to="/jobs" className="btn btn-outline-light btn-lg px-5">
                  <i className="bi bi-search me-2"></i>Browse Jobs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;