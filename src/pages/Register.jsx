import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [role, setRole] = useState('student');
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '', companyName: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim().toLowerCase();
    const trimmedCompany = formData.companyName.trim();

    if (!trimmedName || !trimmedEmail || !formData.password) {
      setError('Please fill in all required fields');
      return;
    }
    if (trimmedName.length < 2) {
      setError('Full name must be at least 2 characters');
      return;
    }
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please provide a valid email address');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (role === 'recruiter' && !trimmedCompany) {
      setError('Company name is required for recruiter accounts');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: trimmedName,
        email: trimmedEmail,
        password: formData.password,
        role,
      };
      if (role === 'recruiter') payload.companyName = trimmedCompany;

      const data = await register(payload);
      if (data?.user?.role === 'recruiter') navigate('/recruiter/dashboard');
      else navigate('/student/dashboard');
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      if (serverMsg) {
        setError(serverMsg);
      } else if (err.code === 'ERR_NETWORK' || !err.response) {
        setError('Cannot connect to server. Please ensure the backend is running on port 5000.');
      } else {
        setError('Registration failed. Please check your details and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-9 col-lg-6">
            <div className="auth-card">
              {/* Logo */}
              <div className="text-center mb-4">
                <div className="brand-icon mx-auto mb-3" style={{ width: '52px', height: '52px', fontSize: '1.5rem' }}>
                  <i className="bi bi-briefcase-fill"></i>
                </div>
                <h2 className="fw-bold text-dark">Create Account</h2>
                <p className="text-muted">Join CareerConnect and start your journey</p>
              </div>

              {/* Role Selection */}
              <div className="mb-4">
                <label className="form-label fw-bold">I am a...</label>
                <div className="row g-3">
                  <div className="col-6">
                    <div
                      className={`role-btn ${role === 'student' ? 'active' : ''}`}
                      onClick={() => setRole('student')}
                    >
                      <i className={`bi bi-mortarboard-fill fs-3 d-block mb-1 ${role === 'student' ? 'text-primary' : 'text-muted'}`}></i>
                      <div className="fw-semibold small">Student / Job Seeker</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div
                      className={`role-btn ${role === 'recruiter' ? 'active' : ''}`}
                      onClick={() => setRole('recruiter')}
                    >
                      <i className={`bi bi-building-fill fs-3 d-block mb-1 ${role === 'recruiter' ? 'text-primary' : 'text-muted'}`}></i>
                      <div className="fw-semibold small">Recruiter / Company</div>
                    </div>
                  </div>
                </div>
              </div>

              {error && (
                <div className="alert alert-danger d-flex align-items-center gap-2">
                  <i className="bi bi-exclamation-triangle-fill"></i>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Full Name *</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-person text-muted"></i></span>
                    <input
                      type="text"
                      className="form-control"
                      name="name"
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Email Address *</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-envelope text-muted"></i></span>
                    <input
                      type="email"
                      className="form-control"
                      name="email"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {role === 'recruiter' && (
                  <div className="mb-3">
                    <label className="form-label">Company Name *</label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-building text-muted"></i></span>
                      <input
                        type="text"
                        className="form-control"
                        name="companyName"
                        placeholder="Your company name"
                        value={formData.companyName}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label">Password *</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-lock text-muted"></i></span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="form-control"
                      name="password"
                      placeholder="Min. 6 characters"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                    <button type="button" className="input-group-text" onClick={() => setShowPassword(!showPassword)}>
                      <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} text-muted`}></i>
                    </button>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label">Confirm Password *</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-lock-fill text-muted"></i></span>
                    <input
                      type="password"
                      className="form-control"
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 fw-semibold"
                  disabled={loading}
                >
                  {loading ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>Creating Account...</>
                  ) : (
                    <><i className="bi bi-person-plus-fill me-2"></i>Create Account</>
                  )}
                </button>
              </form>

              <div className="text-center mt-4 pt-3 border-top">
                <p className="text-muted mb-0">
                  Already have an account?{' '}
                  <Link to="/login" className="text-primary fw-semibold text-decoration-none">
                    Sign in here
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
