import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { user, login, logout } = useAuth();
  const navigate = useNavigate();

  // If already logged in as admin, redirect to admin dashboard
  useEffect(() => {
    if (user && user.role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError('Please provide both administrator email and password');
      return;
    }

    setLoading(true);
    try {
      const data = await login(cleanEmail, password);
      if (data?.user?.role !== 'admin') {
        logout();
        setError('Access denied: Your account does not have administrator privileges.');
        return;
      }
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message;
      if (msg) {
        setError(msg);
      } else if (err.code === 'ERR_NETWORK' || !err.response) {
        setError('Cannot connect to server. Please verify backend is running on port 5000.');
      } else {
        setError('Invalid administrator credentials. Please check and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="admin-login-page d-flex align-items-center justify-content-center py-5"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #090e1a 0%, #0f172a 50%, #1e293b 100%)',
      }}
    >
      <div className="container" style={{ maxWidth: '440px' }}>
        {/* Card */}
        <div
          className="card border-0 shadow-lg rounded-4 overflow-hidden"
          style={{ background: '#ffffff' }}
        >
          {/* Header Banner */}
          <div
            className="p-4 text-center text-white"
            style={{
              background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
            }}
          >
            <div
              className="mx-auto mb-3 rounded-3 d-flex align-items-center justify-content-center shadow"
              style={{
                width: '54px',
                height: '54px',
                background: '#f59e0b',
                color: '#0f172a',
                fontSize: '1.6rem',
              }}
            >
              <i className="bi bi-shield-lock-fill"></i>
            </div>
            <h4 className="fw-bold mb-1">
              Career<span className="text-warning">Connect</span>
            </h4>
            <span
              className="badge bg-warning text-dark text-uppercase fw-bold px-2 py-1"
              style={{ fontSize: '0.72rem', letterSpacing: '0.08em' }}
            >
              Admin Portal Login
            </span>
            <p className="text-white-50 small mb-0 mt-2">
              Sign in with your verified administrator credentials
            </p>
          </div>

          <div className="card-body p-4 p-sm-4">
            {error && (
              <div className="alert alert-danger d-flex align-items-start gap-2 py-2 px-3 small">
                <i className="bi bi-exclamation-triangle-fill fs-6 mt-1 flex-shrink-0"></i>
                <div>{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-secondary">
                  Admin Email Address
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0 text-muted">
                    <i className="bi bi-envelope"></i>
                  </span>
                  <input
                    type="email"
                    className="form-control border-start-0 ps-0"
                    placeholder="admin@careerconnect.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold text-secondary">
                  Password
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0 text-muted">
                    <i className="bi bi-lock"></i>
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-control border-start-0 border-end-0 ps-0"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="input-group-text bg-light border-start-0 text-muted"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex="-1"
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 shadow-sm"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status"></span>
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <i className="bi bi-box-arrow-in-right"></i>
                    <span>Access Admin Console</span>
                  </>
                )}
              </button>
            </form>

            <div className="text-center mt-4 pt-3 border-top">
              <a
                href="/"
                className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1"
              >
                <i className="bi bi-arrow-left"></i>
                <span>Back to CareerConnect Portal</span>
              </a>
            </div>

            {/* Local dev credentials note */}
            <div
              className="mt-3 p-2 rounded-3 text-center"
              style={{ background: 'rgba(15,23,42,0.04)', border: '1px dashed #cbd5e1' }}
            >
              <small className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
                Default: <code>admin@careerconnect.com</code> / <code>Admin@123456</code>
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
