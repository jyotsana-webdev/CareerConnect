import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="d-flex flex-column align-items-center justify-content-center text-center py-5" style={{ minHeight: '70vh' }}>
    <i className="bi bi-exclamation-triangle-fill text-warning mb-3" style={{ fontSize: '5rem' }}></i>
    <h1 className="display-4 fw-bold text-dark">404</h1>
    <h3 className="mb-3 text-muted">Page Not Found</h3>
    <p className="text-muted mb-4" style={{ maxWidth: '400px' }}>
      Oops! The page you're looking for doesn't exist. It might have been moved or deleted.
    </p>
    <div className="d-flex gap-3 flex-wrap justify-content-center">
      <Link to="/" className="btn btn-primary px-4">
        <i className="bi bi-house-fill me-2"></i>Go Home
      </Link>
      <Link to="/jobs" className="btn btn-outline-primary px-4">
        <i className="bi bi-briefcase me-2"></i>Browse Jobs
      </Link>
    </div>
  </div>
);

export default NotFound;
