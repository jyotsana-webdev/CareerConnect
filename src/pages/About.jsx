import { Link } from 'react-router-dom';

const About = () => {
  return (
    <>
      {/* ===== HERO SECTION ===== */}
      <section className="page-header text-center py-5">
        <div className="container">
          <span
            className="section-label mb-3 d-inline-block"
            style={{ background: 'rgba(245, 158, 11, 0.2)', color: 'var(--accent)' }}
          >
            <i className="bi bi-info-circle-fill me-1"></i>About CareerConnect
          </span>
          <h1 className="fw-bold mb-3 text-white display-5">
            Empowering Careers, <span className="text-warning">Bridging Opportunities</span>
          </h1>
          <p className="lead opacity-80 mb-0" style={{ maxWidth: '680px', margin: '0 auto' }}>
            CareerConnect is a modern career portal built to help students, fresh graduates, and job
            seekers discover life-changing jobs and internships while enabling recruiters to connect
            with the right talent.
          </p>
        </div>
      </section>

      {/* ===== ABOUT OVERVIEW SECTION ===== */}
      <section className="section-padding" style={{ background: 'white' }}>
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="section-label">Who We Are</span>
              <h2 className="fw-bold mt-2 mb-4" style={{ color: 'var(--text-dark)' }}>
                A Modern Bridge Between Talent and Opportunity
              </h2>
              <p className="text-muted mb-3" style={{ lineHeight: '1.8' }}>
                Finding that pivotal first internship or full-time graduate role shouldn't be
                confusing, fragmented, or stressful. <strong>CareerConnect</strong> was founded with
                a single purpose: to build an intuitive, transparent platform that connects
                ambitious individuals directly with verified employers.
              </p>
              <p className="text-muted mb-4" style={{ lineHeight: '1.8' }}>
                Whether you are a university student seeking hands-on industry exposure, a recent
                graduate taking your first career leap, or a company seeking high-potential team
                members, CareerConnect brings everything together in one centralized, easy-to-use
                portal.
              </p>

              {/* Core Pillars */}
              <div className="row g-3">
                {[
                  {
                    icon: 'bi-check2-circle',
                    title: 'Verified Listings',
                    desc: 'Every role is published by verified recruiter profiles.',
                  },
                  {
                    icon: 'bi-speedometer2',
                    title: 'Real-Time Tracking',
                    desc: 'Transparent application statuses for peace of mind.',
                  },
                  {
                    icon: 'bi-mortarboard',
                    title: 'Student-First Focus',
                    desc: 'Curated for fresh graduates and early career talent.',
                  },
                  {
                    icon: 'bi-shield-check',
                    title: 'Direct Recruiter Access',
                    desc: 'Apply directly without middleman hurdles.',
                  },
                ].map((item, idx) => (
                  <div className="col-sm-6" key={idx}>
                    <div className="d-flex align-items-start gap-2 p-2">
                      <i className={`bi ${item.icon} text-primary fs-5 mt-1`}></i>
                      <div>
                        <h6 className="fw-bold mb-1 small text-dark">{item.title}</h6>
                        <p className="text-muted small mb-0">{item.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-lg-6">
              <div
                className="p-4 p-md-5 rounded-4 shadow-sm text-white position-relative overflow-hidden"
                style={{
                  background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-mid) 60%, #1e3a6e 100%)',
                }}
              >
                <div
                  className="brand-icon mb-4"
                  style={{ width: '60px', height: '60px', fontSize: '1.8rem' }}
                >
                  <i className="bi bi-briefcase-fill"></i>
                </div>
                <h3 className="fw-bold mb-3 text-white">Your Pathway from College to Career</h3>
                <p className="opacity-80 mb-4" style={{ lineHeight: '1.7' }}>
                  We replace scattered job boards with a single structured hub where candidates build
                  verified profiles, explore matching openings, submit streamlined applications, and
                  track hiring decisions in real time.
                </p>

                <div className="d-flex flex-wrap gap-2 pt-2 border-top border-secondary border-opacity-50">
                  <span className="badge bg-primary bg-opacity-25 text-white border border-light border-opacity-25 px-3 py-2">
                    <i className="bi bi-mortarboard me-1"></i>University Focused
                  </span>
                  <span className="badge bg-warning bg-opacity-25 text-warning border border-warning border-opacity-25 px-3 py-2">
                    <i className="bi bi-star-fill me-1"></i>Career Acceleration
                  </span>
                  <span className="badge bg-success bg-opacity-25 text-white border border-light border-opacity-25 px-3 py-2">
                    <i className="bi bi-people-fill me-1"></i>Recruiter Network
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== MISSION & VISION ===== */}
      <section className="section-padding" style={{ background: 'var(--light-bg)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-label">Our Foundation</span>
            <h2>Our Mission & Vision</h2>
            <p>Guided by our dedication to creating opportunities that transform futures</p>
            <div className="section-divider"></div>
          </div>

          <div className="row g-4 justify-content-center">
            {/* Mission */}
            <div className="col-md-6 col-lg-5">
              <div className="card h-100 border-0 shadow-sm p-4 p-lg-5" style={{ borderRadius: '20px' }}>
                <div
                  className="feature-icon mb-4"
                  style={{
                    background: 'rgba(37, 99, 235, 0.1)',
                    color: 'var(--primary)',
                    width: '68px',
                    height: '68px',
                    fontSize: '2rem',
                    borderRadius: '16px',
                  }}
                >
                  <i className="bi bi-bullseye"></i>
                </div>
                <h3 className="fw-bold mb-3 text-dark">Our Mission</h3>
                <p className="text-muted mb-4" style={{ lineHeight: '1.8', fontSize: '1.05rem' }}>
                  To empower individuals by helping them <strong>discover meaningful opportunities</strong>,
                  <strong>develop rewarding careers</strong>, and <strong>connect seamlessly with employers</strong>.
                  We strive to eliminate the friction in early-career hiring and level the playing
                  field for candidates of all academic backgrounds.
                </p>
                <div className="mt-auto pt-3 border-top">
                  <div className="d-flex align-items-center gap-2 text-primary fw-semibold small">
                    <i className="bi bi-arrow-right-circle-fill"></i>
                    Discover • Develop • Connect
                  </div>
                </div>
              </div>
            </div>

            {/* Vision */}
            <div className="col-md-6 col-lg-5">
              <div className="card h-100 border-0 shadow-sm p-4 p-lg-5" style={{ borderRadius: '20px' }}>
                <div
                  className="feature-icon mb-4"
                  style={{
                    background: 'rgba(245, 158, 11, 0.15)',
                    color: 'var(--accent)',
                    width: '68px',
                    height: '68px',
                    fontSize: '2rem',
                    borderRadius: '16px',
                  }}
                >
                  <i className="bi bi-binoculars-fill"></i>
                </div>
                <h3 className="fw-bold mb-3 text-dark">Our Vision</h3>
                <p className="text-muted mb-4" style={{ lineHeight: '1.8', fontSize: '1.05rem' }}>
                  To make job and internship searching <strong>simpler, more accessible, and more organized</strong>
                  for everyone. We envision a future where every motivated student and professional has
                  unhindered access to career progression, and every employer can find the right talent
                  transparently and efficiently.
                </p>
                <div className="mt-auto pt-3 border-top">
                  <div className="d-flex align-items-center gap-2 text-warning fw-semibold small">
                    <i className="bi bi-arrow-right-circle-fill"></i>
                    Simpler • Accessible • Organized
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== WHAT YOU CAN DO ===== */}
      <section className="section-padding" style={{ background: 'white' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-label">Platform Capabilities</span>
            <h2>What You Can Do on CareerConnect</h2>
            <p>A comprehensive toolkit designed for end-to-end career advancement</p>
            <div className="section-divider"></div>
          </div>

          <div className="row g-4">
            {[
              {
                icon: 'bi-briefcase-fill',
                color: '#2563eb',
                bg: 'rgba(37, 99, 235, 0.1)',
                title: 'Explore Job Opportunities',
                desc: 'Browse verified full-time positions across technology, business, design, finance, and marketing with complete salary details.',
                linkText: 'Browse Jobs',
                linkTo: '/jobs',
              },
              {
                icon: 'bi-mortarboard-fill',
                color: '#10b981',
                bg: 'rgba(16, 185, 129, 0.1)',
                title: 'Discover Internships',
                desc: 'Unlock high-impact summer and semester internships offering competitive stipends, duration filters, and mentorship.',
                linkText: 'Explore Internships',
                linkTo: '/internships',
              },
              {
                icon: 'bi-funnel-fill',
                color: '#f59e0b',
                bg: 'rgba(245, 158, 11, 0.1)',
                title: 'Search & Filter Opportunities',
                desc: 'Easily filter by domain category, location, remote preferences, experience tier, and internship duration with instant updates.',
                linkText: 'Filter Roles',
                linkTo: '/jobs',
              },
              {
                icon: 'bi-building-check',
                color: '#8b5cf6',
                bg: 'rgba(139, 92, 246, 0.1)',
                title: 'Connect with Recruiters',
                desc: 'Learn about hiring companies, their industry footprints, and company sizes before taking the next step in your application.',
                linkText: 'See Companies',
                linkTo: '/jobs',
              },
              {
                icon: 'bi-send-check-fill',
                color: '#06b6d4',
                bg: 'rgba(6, 182, 212, 0.1)',
                title: 'Apply for Opportunities',
                desc: 'Submit job and internship applications seamlessly with saved resume links and custom cover letters in just one click.',
                linkText: 'Get Started',
                linkTo: '/register',
              },
              {
                icon: 'bi-clock-history',
                color: '#ef4444',
                bg: 'rgba(239, 68, 68, 0.1)',
                title: 'Track Applications',
                desc: 'Keep complete tabs on your application lifecycle—from pending submission through shortlisting, interview reviews, and selection.',
                linkText: 'View Dashboard',
                linkTo: '/student/dashboard',
              },
            ].map((card, i) => (
              <div className="col-md-6 col-lg-4" key={i}>
                <div className="card h-100 border-0 shadow-sm p-4 hover-lift" style={{ borderRadius: '16px' }}>
                  <div
                    className="feature-icon mb-3"
                    style={{
                      background: card.bg,
                      color: card.color,
                      width: '54px',
                      height: '54px',
                      borderRadius: '14px',
                      fontSize: '1.4rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <i className={`bi ${card.icon}`}></i>
                  </div>
                  <h5 className="fw-bold mb-2 text-dark">{card.title}</h5>
                  <p className="text-muted small mb-3 flex-grow-1" style={{ lineHeight: '1.6' }}>
                    {card.desc}
                  </p>
                  <Link
                    to={card.linkTo}
                    className="fw-semibold small text-decoration-none d-inline-flex align-items-center gap-1"
                    style={{ color: card.color }}
                  >
                    {card.linkText} <i className="bi bi-chevron-right"></i>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== WHO WE SERVE ===== */}
      <section className="section-padding" style={{ background: 'var(--light-bg)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-label">Our Community</span>
            <h2>Who We Serve</h2>
            <p>Designed with tailored tools for every participant in the hiring ecosystem</p>
            <div className="section-divider"></div>
          </div>

          <div className="row g-4">
            {/* Students & Fresh Graduates */}
            <div className="col-lg-4">
              <div className="card h-100 border-0 shadow-sm p-4" style={{ borderRadius: '18px' }}>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div
                    className="p-3 rounded-3"
                    style={{ background: 'rgba(37, 99, 235, 0.1)', color: 'var(--primary)', fontSize: '1.5rem' }}
                  >
                    <i className="bi bi-mortarboard-fill"></i>
                  </div>
                  <div>
                    <h5 className="fw-bold mb-0 text-dark">Students & Freshers</h5>
                    <small className="text-muted">Early Career Seekers</small>
                  </div>
                </div>
                <p className="text-muted small mb-3" style={{ lineHeight: '1.7' }}>
                  Designed specifically for undergraduate and postgraduate students stepping into the
                  job market. Discover campus placement alternatives, vetted summer internships, and
                  entry-level opportunities without needing years of experience.
                </p>
                <ul className="list-unstyled mb-0 small text-muted">
                  <li className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-check-circle-fill text-success"></i>
                    Student profile builder with skills & academics
                  </li>
                  <li className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-check-circle-fill text-success"></i>
                    Stipend transparency on all internship roles
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <i className="bi bi-check-circle-fill text-success"></i>
                    Zero duplicate applications with live status updates
                  </li>
                </ul>
              </div>
            </div>

            {/* Experienced Job Seekers */}
            <div className="col-lg-4">
              <div className="card h-100 border-0 shadow-sm p-4" style={{ borderRadius: '18px' }}>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div
                    className="p-3 rounded-3"
                    style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', fontSize: '1.5rem' }}
                  >
                    <i className="bi bi-person-workspace"></i>
                  </div>
                  <div>
                    <h5 className="fw-bold mb-0 text-dark">Active Job Seekers</h5>
                    <small className="text-muted">Mid & Senior Talent</small>
                  </div>
                </div>
                <p className="text-muted small mb-3" style={{ lineHeight: '1.7' }}>
                  Whether transitioning into a new industry or seeking high-growth opportunities,
                  job seekers can explore categorized openings with comprehensive requirements,
                  salary bands, remote flexibility, and clear hiring timelines.
                </p>
                <ul className="list-unstyled mb-0 small text-muted">
                  <li className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-check-circle-fill text-success"></i>
                    Direct access to company descriptions and culture
                  </li>
                  <li className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-check-circle-fill text-success"></i>
                    Remote & on-site location filtering
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <i className="bi bi-check-circle-fill text-success"></i>
                    Easy profile updates and career tracking
                  </li>
                </ul>
              </div>
            </div>

            {/* Recruiters & Companies */}
            <div className="col-lg-4">
              <div className="card h-100 border-0 shadow-sm p-4" style={{ borderRadius: '18px' }}>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div
                    className="p-3 rounded-3"
                    style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent)', fontSize: '1.5rem' }}
                  >
                    <i className="bi bi-building-fill"></i>
                  </div>
                  <div>
                    <h5 className="fw-bold mb-0 text-dark">Recruiters & Companies</h5>
                    <small className="text-muted">Hiring Teams & Founders</small>
                  </div>
                </div>
                <p className="text-muted small mb-3" style={{ lineHeight: '1.7' }}>
                  From agile tech startups to established corporate enterprises, recruiters can
                  publish openings, review incoming applicant dossiers, download resumes, and manage
                  statuses from an organized dedicated recruiter dashboard.
                </p>
                <ul className="list-unstyled mb-0 small text-muted">
                  <li className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-check-circle-fill text-success"></i>
                    Fast posting for jobs and paid internships
                  </li>
                  <li className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-check-circle-fill text-success"></i>
                    Manage applicant statuses (Shortlist, Select, Reject)
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <i className="bi bi-check-circle-fill text-success"></i>
                    Custom recruiter notes on applicant files
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="cta-section">
        <div className="container text-center">
          <span
            className="section-label mb-3"
            style={{ background: 'rgba(245, 158, 11, 0.2)', color: 'var(--accent)' }}
          >
            Take The Next Step
          </span>
          <h2 className="fw-bold mb-3 text-white display-6">Your Career Journey Starts Here</h2>
          <p className="opacity-80 mb-4" style={{ maxWidth: '620px', margin: '0 auto' }}>
            Discover thousands of active jobs and internships, connect with verified recruiters,
            and take complete control of your career path today.
          </p>
          <div className="d-flex gap-3 justify-content-center flex-wrap">
            <Link to="/jobs" className="btn btn-warning btn-lg fw-bold px-4 py-2">
              <i className="bi bi-briefcase-fill me-2"></i>Explore Opportunities
            </Link>
            <Link to="/internships" className="btn btn-outline-light btn-lg px-4 py-2">
              <i className="bi bi-mortarboard-fill me-2"></i>Browse Internships
            </Link>
            <Link to="/contact" className="btn btn-outline-light btn-lg px-4 py-2">
              <i className="bi bi-envelope-fill me-2"></i>Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default About;
