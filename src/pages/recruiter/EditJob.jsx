import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../../utils/api';
import DashboardSidebar from '../../components/DashboardSidebar';
import LoadingSpinner from '../../components/LoadingSpinner';

const CATEGORIES = ['Technology', 'Marketing', 'Finance', 'Design', 'Sales', 'HR', 'Operations', 'Education', 'Healthcare', 'Other'];

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [reqInput, setReqInput] = useState('');
  const [respInput, setRespInput] = useState('');

  const [form, setForm] = useState({
    title: '', description: '', type: 'job', location: '',
    isRemote: false, salaryMin: '', salaryMax: '', stipend: '',
    duration: '', experienceLevel: 'any', category: 'Technology',
    skills: [], requirements: [], responsibilities: [],
    deadline: '', openings: 1, isActive: true,
  });

  useEffect(() => {
    API.get(`/jobs/${id}`)
      .then(({ data }) => {
        const j = data.job;
        setForm({
          title: j.title || '',
          description: j.description || '',
          type: j.type || 'job',
          location: j.location || '',
          isRemote: j.isRemote || false,
          salaryMin: j.salaryMin || '',
          salaryMax: j.salaryMax || '',
          stipend: j.stipend || '',
          duration: j.duration || '',
          experienceLevel: j.experienceLevel || 'any',
          category: j.category || 'Technology',
          skills: j.skills || [],
          requirements: j.requirements || [],
          responsibilities: j.responsibilities || [],
          deadline: j.deadline ? j.deadline.split('T')[0] : '',
          openings: j.openings || 1,
          isActive: j.isActive !== undefined ? j.isActive : true,
        });
      })
      .catch(() => navigate('/recruiter/jobs'))
      .finally(() => setLoading(false));
  }, [id]);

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
    setSaving(true);
    setError('');
    try {
      const payload = { ...form };
      if (form.salaryMin) payload.salaryMin = Number(form.salaryMin);
      if (form.salaryMax) payload.salaryMax = Number(form.salaryMax);
      payload.openings = Number(form.openings);
      await API.put(`/jobs/${id}`, payload);
      navigate('/recruiter/jobs');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update job');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="dashboard-layout"><DashboardSidebar /><div className="dashboard-content"><LoadingSpinner /></div></div>;

  return (
    <div className="dashboard-layout">
      <DashboardSidebar />
      <div className="dashboard-content">
        <div className="mb-4">
          <h4 className="fw-bold mb-1">Edit Job Posting</h4>
          <p className="text-muted">Update your job or internship listing</p>
        </div>

        {error && <div className="alert alert-danger mb-4">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-4 text-primary"><i className="bi bi-info-circle me-2"></i>Basic Details</h6>
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label">Job Title *</label>
                  <input type="text" className="form-control" name="title" value={form.title} onChange={handleChange} required />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Status</label>
                  <select className="form-select" name="isActive" value={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.value === 'true' })}>
                    <option value="true">Active (Accepting Applications)</option>
                    <option value="false">Closed</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Category</label>
                  <select className="form-select" name="category" value={form.category} onChange={handleChange}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Experience Level</label>
                  <select className="form-select" name="experienceLevel" value={form.experienceLevel} onChange={handleChange}>
                    <option value="any">Any Level</option>
                    <option value="entry">Entry Level</option>
                    <option value="mid">Mid Level</option>
                    <option value="senior">Senior Level</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Openings</label>
                  <input type="number" className="form-control" name="openings" value={form.openings} onChange={handleChange} min="1" />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Location *</label>
                  <input type="text" className="form-control" name="location" value={form.location} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Deadline</label>
                  <input type="date" className="form-control" name="deadline" value={form.deadline} onChange={handleChange} />
                </div>
                <div className="col-12">
                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" name="isRemote" checked={form.isRemote} onChange={handleChange} id="remoteCheck" />
                    <label className="form-check-label" htmlFor="remoteCheck">Remote position</label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-4 text-primary"><i className="bi bi-currency-rupee me-2"></i>Compensation</h6>
              <div className="row g-3">
                {form.type === 'job' ? (
                  <>
                    <div className="col-md-6">
                      <label className="form-label">Min Salary (₹/yr)</label>
                      <input type="number" className="form-control" name="salaryMin" value={form.salaryMin} onChange={handleChange} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Max Salary (₹/yr)</label>
                      <input type="number" className="form-control" name="salaryMax" value={form.salaryMax} onChange={handleChange} />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="col-md-6">
                      <label className="form-label">Stipend</label>
                      <input type="text" className="form-control" name="stipend" value={form.stipend} onChange={handleChange} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Duration</label>
                      <input type="text" className="form-control" name="duration" value={form.duration} onChange={handleChange} />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-4 text-primary"><i className="bi bi-file-text me-2"></i>Description</h6>
              <textarea className="form-control" name="description" value={form.description} onChange={handleChange} rows={6} required maxLength={5000} />
            </div>
          </div>

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 text-primary">Requirements</h6>
              <div className="d-flex gap-2 mb-3">
                <input type="text" className="form-control" value={reqInput} onChange={(e) => setReqInput(e.target.value)} placeholder="Add requirement" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('requirements', reqInput, setReqInput))} />
                <button type="button" className="btn btn-outline-primary" onClick={() => addItem('requirements', reqInput, setReqInput)}>Add</button>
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

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 text-primary">Skills Required</h6>
              <div className="d-flex gap-2 mb-3">
                <input type="text" className="form-control" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} placeholder="Add skill" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('skills', skillInput, setSkillInput))} />
                <button type="button" className="btn btn-outline-primary" onClick={() => addItem('skills', skillInput, setSkillInput)}>Add</button>
              </div>
              <div className="d-flex flex-wrap gap-2">
                {form.skills.map((s, i) => (
                  <span key={i} className="badge bg-primary d-flex align-items-center gap-1 px-3 py-2">
                    {s}
                    <button type="button" className="btn-close btn-close-white ms-1" style={{ fontSize: '0.5rem' }} onClick={() => removeItem('skills', i)}></button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="d-flex gap-3">
            <button type="submit" className="btn btn-primary px-5" disabled={saving}>
              {saving ? <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</> : <><i className="bi bi-check2 me-2"></i>Update Job</>}
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/recruiter/jobs')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditJob;
