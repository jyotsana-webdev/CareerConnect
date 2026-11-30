import { useState, useEffect } from 'react';
import API from '../../utils/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminSettings = () => {
  const [systemInfo, setSystemInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSettings = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await API.get('/admin/settings');
      if (data.success) {
        setSystemInfo(data.system);
      }
    } catch (err) {
      console.error('Fetch system settings error:', err);
      setError(err.response?.data?.message || 'Failed to load system settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const formatUptime = (seconds) => {
    if (!seconds) return '0s';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  };

  return (
    <div className="admin-settings-page">
      {/* Header */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold text-dark mb-1">System Settings & Status</h4>
          <p className="text-muted small mb-0">
            Platform runtime configuration, database health, and administrator profile
          </p>
        </div>
        <button
          onClick={fetchSettings}
          className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2 align-self-start"
        >
          <i className="bi bi-arrow-clockwise"></i>
          <span>Refresh Status</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <div>{error}</div>
        </div>
      )}

      {loading ? (
        <div className="py-5 text-center">
          <LoadingSpinner text="Checking platform health & configuration..." />
        </div>
      ) : (
        <div className="row g-4">
          {/* Current Administrator Account */}
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
              <div className="d-flex align-items-center gap-3 mb-3">
                <div
                  className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: '48px',
                    height: '48px',
                    background: '#fef3c7',
                    color: '#b45309',
                    fontSize: '1.4rem',
                  }}
                >
                  <i className="bi bi-shield-check"></i>
                </div>
                <div>
                  <h6 className="fw-bold text-dark mb-0">Active Administrator Profile</h6>
                  <small className="text-muted">Authenticated admin session details</small>
                </div>
              </div>

              <div className="p-3 bg-light rounded-3 mb-3">
                <div className="d-flex justify-content-between py-1 border-bottom">
                  <span className="small text-muted">Admin Name:</span>
                  <span className="small fw-semibold text-dark">{systemInfo?.adminUser?.name || 'Administrator'}</span>
                </div>
                <div className="d-flex justify-content-between py-1 border-bottom">
                  <span className="small text-muted">Admin Email:</span>
                  <span className="small fw-semibold text-dark">{systemInfo?.adminUser?.email || 'admin@careerconnect.com'}</span>
                </div>
                <div className="d-flex justify-content-between py-1">
                  <span className="small text-muted">Assigned Role:</span>
                  <span className="badge bg-primary text-uppercase" style={{ fontSize: '0.7rem' }}>
                    {systemInfo?.adminUser?.role || 'admin'}
                  </span>
                </div>
              </div>

              <p className="small text-muted mb-0">
                <i className="bi bi-info-circle me-1"></i>
                This administrator account has full unrestricted access to oversee students, recruiters, postings, and applications.
              </p>
            </div>
          </div>

          {/* Database & Runtime Health */}
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
              <div className="d-flex align-items-center gap-3 mb-3">
                <div
                  className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: '48px',
                    height: '48px',
                    background: '#ecfdf5',
                    color: '#059669',
                    fontSize: '1.4rem',
                  }}
                >
                  <i className="bi bi-hdd-network"></i>
                </div>
                <div>
                  <h6 className="fw-bold text-dark mb-0">Database & Server Runtime</h6>
                  <small className="text-muted">Live server and Atlas database status</small>
                </div>
              </div>

              <div className="p-3 bg-light rounded-3 mb-3">
                <div className="d-flex justify-content-between py-1 border-bottom">
                  <span className="small text-muted">Database Engine:</span>
                  <span className="badge bg-success bg-opacity-15 text-success">
                    <i className="bi bi-check2 me-1"></i>
                    {systemInfo?.databaseStatus || 'Connected'}
                  </span>
                </div>
                <div className="d-flex justify-content-between py-1 border-bottom">
                  <span className="small text-muted">Database Cluster:</span>
                  <span className="small fw-semibold text-dark text-truncate" style={{ maxWidth: '240px' }}>
                    {systemInfo?.databaseHost || 'MongoDB Atlas'}
                  </span>
                </div>
                <div className="d-flex justify-content-between py-1 border-bottom">
                  <span className="small text-muted">Node.js Runtime:</span>
                  <span className="small fw-semibold text-dark">{systemInfo?.nodeVersion || 'Node.js'}</span>
                </div>
                <div className="d-flex justify-content-between py-1 border-bottom">
                  <span className="small text-muted">Environment:</span>
                  <span className="small fw-semibold text-dark text-capitalize">{systemInfo?.environment || 'development'}</span>
                </div>
                <div className="d-flex justify-content-between py-1">
                  <span className="small text-muted">API Server Uptime:</span>
                  <span className="small fw-semibold text-dark">{formatUptime(systemInfo?.serverUptimeSeconds)}</span>
                </div>
              </div>

              <p className="small text-muted mb-0">
                <i className="bi bi-shield-shaded me-1 text-success"></i>
                Connected securely via Mongoose ODM and JWT Bearer token authentication.
              </p>
            </div>
          </div>

          {/* Maintenance & Seed CLI Reference */}
          <div className="col-12">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h6 className="fw-bold text-dark mb-3">
                <i className="bi bi-terminal text-primary me-2"></i>
                Administrator CLI Reference & Local Setup
              </h6>

              <div className="row g-3">
                <div className="col-md-6">
                  <div className="p-3 border rounded-3 bg-light h-100">
                    <h6 className="fw-semibold small text-dark mb-1">Create or Reset Admin Account</h6>
                    <p className="small text-muted mb-2">
                      To safely seed or verify the administrator account locally without touching raw MongoDB:
                    </p>
                    <code className="d-block p-2 rounded bg-dark text-warning small user-select-all mb-2">
                      cd backend; npm run seed
                    </code>
                    <small className="text-secondary d-block" style={{ fontSize: '0.75rem' }}>
                      Reads <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD</code> from <code>backend/.env</code>.
                    </small>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="p-3 border rounded-3 bg-light h-100">
                    <h6 className="fw-semibold small text-dark mb-1">Seed Realistic College Demo Data</h6>
                    <p className="small text-muted mb-2">
                      Populates verified demo recruiters, jobs, and internship postings in MongoDB:
                    </p>
                    <code className="d-block p-2 rounded bg-dark text-warning small user-select-all mb-2">
                      cd backend; npm run seed:data
                    </code>
                    <small className="text-secondary d-block" style={{ fontSize: '0.75rem' }}>
                      Creates realistic technology, finance, and design opportunities for university evaluation.
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSettings;
