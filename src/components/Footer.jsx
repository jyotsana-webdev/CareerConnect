import { Link, useLocation } from 'react-router-dom';

const Footer = () => {
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) {
    return null;
  }
  return (
    <footer className="footer-section pt-5 pb-3">
      <div className="container">
        <div className="row g-4 mb-4">
          {/* Brand */}
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="brand-icon">
                <i className="bi bi-briefcase-fill"></i>
              </div>
              <div className="footer-brand-title fs-5">
                CareerConnect
              </div>
            </div>
            <p className="footer-desc small mb-3">
              Connecting talented students and job seekers with top companies and recruiters.
              Your next career opportunity starts here.
            </p>
            <div className="d-flex gap-3 mt-3">
              <a href="#" className="footer-social-link" aria-label="LinkedIn"><i className="bi bi-linkedin"></i></a>
              <a href="#" className="footer-social-link" aria-label="Twitter / X"><i className="bi bi-twitter-x"></i></a>
              <a href="#" className="footer-social-link" aria-label="Facebook"><i className="bi bi-facebook"></i></a>
              <a href="#" className="footer-social-link" aria-label="Instagram"><i className="bi bi-instagram"></i></a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-4">
            <h6 className="footer-heading mb-3">Quick Links</h6>
            <ul className="list-unstyled mb-0">
              <li className="mb-2"><Link to="/" className="footer-link">Home</Link></li>
              <li className="mb-2"><Link to="/jobs" className="footer-link">Browse Jobs</Link></li>
              <li className="mb-2"><Link to="/internships" className="footer-link">Internships</Link></li>
              <li className="mb-2"><Link to="/about" className="footer-link">About Us</Link></li>
              <li className="mb-2"><Link to="/contact" className="footer-link">Contact & Feedback</Link></li>
            </ul>
          </div>

          {/* For Job Seekers */}
          <div className="col-lg-3 col-md-4">
            <h6 className="footer-heading mb-3">For Job Seekers</h6>
            <ul className="list-unstyled mb-0">
              <li className="mb-2"><Link to="/register" className="footer-link">Create Account</Link></li>
              <li className="mb-2"><Link to="/jobs" className="footer-link">Search Jobs</Link></li>
              <li className="mb-2"><Link to="/student/profile" className="footer-link">Build Profile</Link></li>
              <li className="mb-2"><Link to="/student/applications" className="footer-link">My Applications</Link></li>
            </ul>
          </div>

          {/* For Recruiters */}
          <div className="col-lg-3 col-md-4">
            <h6 className="footer-heading mb-3">For Recruiters</h6>
            <ul className="list-unstyled mb-0">
              <li className="mb-2"><Link to="/register" className="footer-link">Post a Job</Link></li>
              <li className="mb-2"><Link to="/register" className="footer-link">Find Talent</Link></li>
              <li className="mb-2"><Link to="/recruiter/dashboard" className="footer-link">Recruiter Dashboard</Link></li>
              <li className="mb-2"><Link to="/recruiter/applications" className="footer-link">View Applications</Link></li>
            </ul>
          </div>
        </div>

        <hr className="footer-divider" />
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 footer-bottom-text">
          <p className="mb-0">
            &copy; {new Date().getFullYear()} CareerConnect. All rights reserved. | <span className="footer-project-tag">MCA Project</span>
          </p>
          <p className="mb-0">
            Built with <i className="bi bi-heart-fill text-danger mx-1"></i> using the MERN Stack
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
