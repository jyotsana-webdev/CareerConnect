import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../utils/api';
import DashboardSidebar from '../../components/DashboardSidebar';

const CATEGORIES = ['Technology', 'Marketing', 'Finance', 'Design', 'Sales', 'HR', 'Operations', 'Education', 'Healthcare', 'Other'];

const PostJob = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [reqInput, setReqInput] = useState('');
  const [respInput, setRespInput] = useState('');

  const [form, setForm] = useState({
    title: '', description: '', type: 'job', location: '',
    isRemote: false, salaryMin: '', salaryMax: '', stipend: '',
    duration: '', experienceLevel: 'any', category: 'Technology',
    skills: [], requirements: [], responsibilities: [],
    deadline: '', openings: 1,
  });

  const handleChange = (e) => {
    const { name, value, type: t, checked } = e.target;
    setForm({ ...form, [name]: t === 'checkbox' ? checked : value });
  };

  const addItem = (field, value, setter) => {
    const v = value.trim();
    if (!v) return;
    setForm({ ...form, [field]: [...form[field], v] });
    setter('');
  };

  const removeItem = (field, idx) => setForm({ ...form, [field]: form[field].filter((_, i) => i !== idx) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.location) {
      setError('Title, description, and location are required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = { ...form };
      if (form.salaryMin) payload.salaryMin = Number(form.salaryMin);
      if (form.salaryMax) payload.salaryMax = Number(form.salaryMax);
      if (form.openings) payload.openings = Number(form.openings);
      await API.post('/jobs', payload);
      navigate('/recruiter/jobs');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create job posting');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <DashboardSidebar />
      <div className="dashboard-content">
        <div className="mb-4">
          <h4 className="fw-bold mb-1">Post a New Job</h4>
          <p className="text-muted">Create a job or internship listing to attract candidates</p>
        </div>

        {error && <div className="alert alert-danger mb-4"><i className="bi bi-exclamation-circle me-2"></i>{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Basic Details */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-4 text-primary"><i className="bi bi-info-circle me-2"></i>Basic Details</h6>
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label">Job Title *</label>
                  <input type="text" className="form-control" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Full Stack Developer, Marketing Intern" required />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Posting Type *</label>
                  <select className="form-select" name="type" value={form.type} onChange={handleChange}>
                    <option value="job">Job (Full-time)</option>
                    <option value="internship">Internship</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Category *</label>
                  <select className="form-select" name="category" value={form.category} onChange={handleChange}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Experience Level</label>
                  <select className="form-select" name="experienceLevel" value={form.experienceLevel} onChange={handleChange}>
                    <option value="any">Any Level</option>
                    <option value="entry">Entry Level (0-2 yrs)</option>
                    <option value="mid">Mid Level (2-5 yrs)</option>
                    <option value="senior">Senior Level (5+ yrs)</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Number of Openings</label>
                  <input type="number" className="form-control" name="openings" value={form.openings} onChange={handleChange} min="1" max="100" />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Location *</label>
                  <input type="text" className="form-control" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Mumbai, Maharashtra" required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Application Deadline</label>
                  <input type="date" className="form-control" name="deadline" value={form.deadline} onChange={handleChange} min={new Date().toISOString().split('T')[0]} />
                </div>
                <div className="col-12">
                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" name="isRemote" checked={form.isRemote} onChange={handleChange} id="remoteCheck" />
                    <label className="form-check-label" htmlFor="remoteCheck">
                      <i className="bi bi-wifi me-1 text-success"></i>This is a remote/work-from-home position
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Compensation */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-4 text-primary"><i className="bi bi-currency-rupee me-2"></i>Compensation</h6>
              <div className="row g-3">
                {form.type === 'job' ? (
                  <>
                    <div className="col-md-6">
                      <label className="form-label">Minimum Salary (₹/year)</label>
                      <input type="number" className="form-control" name="salaryMin" value={form.salaryMin} onChange={handleChange} placeholder="e.g. 300000" />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Maximum Salary (₹/year)</label>
                      <input type="number" className="form-control" name="salaryMax" value={form.salaryMax} onChange={handleChange} placeholder="e.g. 600000" />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="col-md-6">
                      <label className="form-label">Stipend</label>
                      <input type="text" className="form-control" name="stipend" value={form.stipend} onChange={handleChange} placeholder="e.g. ₹15,000/month or Unpaid" />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Duration</label>
                      <input type="text" className="form-control" name="duration" value={form.duration} onChange={handleChange} placeholder="e.g. 3 months, 6 months" />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-4 text-primary"><i className="bi bi-file-text me-2"></i>Job Description</h6>
              <textarea className="form-control" name="description" value={form.description} onChange={handleChange} rows={6} placeholder="Describe the role, what the candidate will be doing, the team environment, etc." required maxLength={5000} />
              <div className="form-text">{form.description.length}/5000 characters</div>
            </div>
          </div>

          {/* Requirements */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-4 text-primary"><i className="bi bi-check2-square me-2"></i>Requirements</h6>
              <div className="d-flex gap-2 mb-3">
                <input type="text" className="form-control" value={reqInput} onChange={(e) => setReqInput(e.target.value)} placeholder="e.g. Bachelor's degree in Computer Science" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('requirements', reqInput, setReqInput))} />
                <button type="button" className="btn btn-outline-primary px-4" onClick={() => addItem('requirements', reqInput, setReqInput)}>Add</button>
              </div>
              {form.requirements.map((r, i) => (
                <div key={i} className="d-flex align-items-center gap-2 mb-2 p-2 rounded" style={{ background: 'var(--light-bg)' }}>
                  <i className="bi bi-check-circle-fill text-success"></i>
                  <span className="flex-grow-1 small">{r}</span>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeItem('requirements', i)}><i className="bi bi-x"></i></button>
                </div>
              ))}
            </div>
          </div>

          {/* Responsibilities */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-4 text-primary"><i className="bi bi-list-task me-2"></i>Responsibilities</h6>
              <div className="d-flex gap-2 mb-3">
                <input type="text" className="form-control" value={respInput} onChange={(e) => setRespInput(e.target.value)} placeholder="e.g. Develop and maintain web applications" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('responsibilities', respInput, setRespInput))} />
                <button type="button" className="btn btn-outline-primary px-4" onClick={() => addItem('responsibilities', respInput, setRespInput)}>Add</button>
              </div>
              {form.responsibilities.map((r, i) => (
                <div key={i} className="d-flex align-items-center gap-2 mb-2 p-2 rounded" style={{ background: 'var(--light-bg)' }}>
                  <i className="bi bi-arrow-right-circle-fill text-primary"></i>
                  <span className="flex-grow-1 small">{r}</span>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeItem('responsibilities', i)}><i className="bi bi-x"></i></button>
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-4 text-primary"><i className="bi bi-tools me-2"></i>Required Skills</h6>
              <div className="d-flex gap-2 mb-3">
                <input type="text" className="form-control" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} placeholder="e.g. React.js, Node.js, MongoDB" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('skills', skillInput, setSkillInput))} />
                <button type="button" className="btn btn-outline-primary px-4" onClick={() => addItem('skills', skillInput, setSkillInput)}>Add</button>
              </div>
              <div className="d-flex flex-wrap gap-2">
                {form.skills.map((s, i) => (
                  <span key={i} className="badge bg-primary d-flex align-items-center gap-1 px-3 py-2" style={{ fontSize: '0.85rem' }}>
                    {s}
                    <button type="button" className="btn-close btn-close-white ms-1" style={{ fontSize: '0.5rem' }} onClick={() => removeItem('skills', i)}></button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="d-flex gap-3">
            <button type="submit" className="btn btn-primary px-5 py-2" disabled={loading}>
              {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Publishing...</> : <><i className="bi bi-send-fill me-2"></i>Publish Job</>}
            </button>
            <button type="button" className="btn btn-outline-secondary px-4" onClick={() => navigate('/recruiter/jobs')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostJob;
