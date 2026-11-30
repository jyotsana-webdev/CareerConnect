import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';
import DashboardSidebar from '../../components/DashboardSidebar';

const SKILLS_LIST = ['JavaScript', 'Python', 'React', 'Node.js', 'Java', 'SQL', 'HTML/CSS', 'MongoDB', 'Express', 'Git', 'C++', 'Machine Learning', 'Data Analysis', 'UI/UX Design', 'Communication'];

const StudentProfile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('basic');

  const [formData, setFormData] = useState({
    name: '', phone: '', location: '', bio: '', resumeLink: '',
    skills: [], education: [], experience: [],
  });

  const [newSkill, setNewSkill] = useState('');
  const [newEdu, setNewEdu] = useState({ degree: '', institution: '', year: '' });
  const [newExp, setNewExp] = useState({ title: '', company: '', duration: '', description: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        location: user.location || '',
        bio: user.bio || '',
        resumeLink: user.resumeLink || '',
        skills: user.skills || [],
        education: user.education || [],
        experience: user.experience || [],
      });
    }
  }, [user]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const addSkill = () => {
    const skill = newSkill.trim();
    if (skill && !formData.skills.includes(skill)) {
      setFormData({ ...formData, skills: [...formData.skills, skill] });
    }
    setNewSkill('');
  };

  const removeSkill = (s) => setFormData({ ...formData, skills: formData.skills.filter(sk => sk !== s) });

  const addEducation = () => {
    if (!newEdu.degree || !newEdu.institution) return;
    setFormData({ ...formData, education: [...formData.education, { ...newEdu }] });
    setNewEdu({ degree: '', institution: '', year: '' });
  };

  const removeEducation = (i) => setFormData({ ...formData, education: formData.education.filter((_, idx) => idx !== i) });

  const addExperience = () => {
    if (!newExp.title || !newExp.company) return;
    setFormData({ ...formData, experience: [...formData.experience, { ...newExp }] });
    setNewExp({ title: '', company: '', duration: '', description: '' });
  };

  const removeExperience = (i) => setFormData({ ...formData, experience: formData.experience.filter((_, idx) => idx !== i) });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await API.put('/users/profile', formData);
      updateUser(data.user);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError('');
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('Passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwError('New password must be at least 6 characters');
      return;
    }
    setPwSaving(true);
    try {
      await API.put('/users/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwSuccess('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setPwSuccess(''), 3000);
    } catch (err) {
      setPwError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <DashboardSidebar />
      <div className="dashboard-content">
        <div className="mb-4">
          <h4 className="fw-bold mb-1">My Profile</h4>
          <p className="text-muted">Manage your personal and professional information</p>
        </div>

        {success && <div className="alert alert-success"><i className="bi bi-check-circle me-2"></i>{success}</div>}
        {error && <div className="alert alert-danger"><i className="bi bi-exclamation-circle me-2"></i>{error}</div>}

        {/* Tabs */}
        <ul className="nav nav-tabs mb-4">
          {[
            { key: 'basic', label: 'Basic Info', icon: 'bi-person' },
            { key: 'skills', label: 'Skills', icon: 'bi-tools' },
            { key: 'education', label: 'Education', icon: 'bi-mortarboard' },
            { key: 'experience', label: 'Experience', icon: 'bi-briefcase' },
            { key: 'password', label: 'Password', icon: 'bi-lock' },
          ].map(tab => (
            <li className="nav-item" key={tab.key}>
              <button
                className={`nav-link ${activeTab === tab.key ? 'active fw-semibold' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                <i className={`bi ${tab.icon} me-1`}></i>{tab.label}
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={handleSave}>
          {/* Basic Info */}
          {activeTab === 'basic' && (
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h6 className="fw-bold mb-4">Personal Information</h6>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Full Name *</label>
                    <input type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Phone Number</label>
                    <input type="tel" className="form-control" name="phone" value={formData.phone} onChange={handleChange} placeholder="+91 9876543210" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Location</label>
                    <input type="text" className="form-control" name="location" value={formData.location} onChange={handleChange} placeholder="City, State" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Resume Link</label>
                    <input type="url" className="form-control" name="resumeLink" value={formData.resumeLink} onChange={handleChange} placeholder="https://drive.google.com/..." />
                    <div className="form-text">Link to your resume (Google Drive, etc.)</div>
                  </div>
                  <div className="col-12">
                    <label className="form-label">Bio / Summary</label>
                    <textarea className="form-control" name="bio" value={formData.bio} onChange={handleChange} rows={4} placeholder="Write a short professional summary about yourself..." maxLength={500} />
                    <div className="form-text">{formData.bio.length}/500 characters</div>
                  </div>
                  <div className="col-12">
                    <label className="form-label">Email (read-only)</label>
                    <input type="email" className="form-control" value={user?.email || ''} disabled />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Skills */}
          {activeTab === 'skills' && (
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h6 className="fw-bold mb-4">Technical & Professional Skills</h6>
                <div className="mb-3">
                  <label className="form-label">Add a Skill</label>
                  <div className="d-flex gap-2">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. React.js"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    />
                    <button type="button" className="btn btn-primary px-4" onClick={addSkill}>Add</button>
                  </div>
                </div>
                <div className="mb-4">
                  <p className="text-muted small mb-2">Popular skills (click to add):</p>
                  <div className="d-flex flex-wrap gap-2">
                    {SKILLS_LIST.filter(s => !formData.skills.includes(s)).map(s => (
                      <button
                        key={s}
                        type="button"
                        className="btn btn-sm btn-outline-secondary rounded-pill"
                        onClick={() => setFormData({ ...formData, skills: [...formData.skills, s] })}
                      >
                        + {s}
                      </button>
                    ))}
                  </div>
                </div>
                {formData.skills.length > 0 && (
                  <div>
                    <label className="form-label">Your Skills:</label>
                    <div className="d-flex flex-wrap gap-2">
                      {formData.skills.map((s, i) => (
                        <span key={i} className="badge bg-primary d-flex align-items-center gap-1 px-3 py-2" style={{ fontSize: '0.85rem' }}>
                          {s}
                          <button type="button" className="btn-close btn-close-white ms-1" style={{ fontSize: '0.5rem' }} onClick={() => removeSkill(s)}></button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Education */}
          {activeTab === 'education' && (
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h6 className="fw-bold mb-4">Education History</h6>
                <div className="row g-3 mb-3 p-3 border rounded-3" style={{ background: 'var(--light-bg)' }}>
                  <h6 className="text-muted small fw-semibold">Add New Education</h6>
                  <div className="col-md-4">
                    <label className="form-label">Degree / Course</label>
                    <input type="text" className="form-control" placeholder="e.g. MCA" value={newEdu.degree} onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })} />
                  </div>
                  <div className="col-md-5">
                    <label className="form-label">Institution</label>
                    <input type="text" className="form-control" placeholder="University/College name" value={newEdu.institution} onChange={(e) => setNewEdu({ ...newEdu, institution: e.target.value })} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Passing Year</label>
                    <input type="text" className="form-control" placeholder="e.g. 2024" value={newEdu.year} onChange={(e) => setNewEdu({ ...newEdu, year: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <button type="button" className="btn btn-success" onClick={addEducation}>
                      <i className="bi bi-plus-circle me-1"></i>Add Education
                    </button>
                  </div>
                </div>
                {formData.education.length > 0 && (
                  <div className="mt-3">
                    {formData.education.map((e, i) => (
                      <div key={i} className="d-flex justify-content-between align-items-start p-3 border rounded-3 mb-2">
                        <div>
                          <strong>{e.degree}</strong>
                          <p className="text-muted small mb-0">{e.institution} {e.year && `· ${e.year}`}</p>
                        </div>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeEducation(i)}>
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Experience */}
          {activeTab === 'experience' && (
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <h6 className="fw-bold mb-4">Work Experience</h6>
                <div className="row g-3 mb-3 p-3 border rounded-3" style={{ background: 'var(--light-bg)' }}>
                  <h6 className="text-muted small fw-semibold">Add New Experience</h6>
                  <div className="col-md-6">
                    <label className="form-label">Job Title</label>
                    <input type="text" className="form-control" placeholder="e.g. Software Intern" value={newExp.title} onChange={(e) => setNewExp({ ...newExp, title: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Company</label>
                    <input type="text" className="form-control" placeholder="Company name" value={newExp.company} onChange={(e) => setNewExp({ ...newExp, company: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Duration</label>
                    <input type="text" className="form-control" placeholder="e.g. 3 months" value={newExp.duration} onChange={(e) => setNewExp({ ...newExp, duration: e.target.value })} />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label">Description</label>
                    <input type="text" className="form-control" placeholder="Brief description of your role" value={newExp.description} onChange={(e) => setNewExp({ ...newExp, description: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <button type="button" className="btn btn-success" onClick={addExperience}>
                      <i className="bi bi-plus-circle me-1"></i>Add Experience
                    </button>
                  </div>
                </div>
                {formData.experience.length > 0 && formData.experience.map((exp, i) => (
                  <div key={i} className="d-flex justify-content-between align-items-start p-3 border rounded-3 mb-2">
                    <div>
                      <strong>{exp.title}</strong>
                      <p className="text-muted small mb-0">{exp.company} {exp.duration && `· ${exp.duration}`}</p>
                      {exp.description && <p className="text-muted small mb-0">{exp.description}</p>}
                    </div>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeExperience(i)}>
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab !== 'password' && (
            <div className="mt-4">
              <button type="submit" className="btn btn-primary px-5" disabled={saving}>
                {saving ? <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</> : <><i className="bi bi-check2 me-2"></i>Save Changes</>}
              </button>
            </div>
          )}
        </form>

        {/* Password Tab */}
        {activeTab === 'password' && (
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4" style={{ maxWidth: '480px' }}>
              <h6 className="fw-bold mb-4">Change Password</h6>
              {pwSuccess && <div className="alert alert-success">{pwSuccess}</div>}
              {pwError && <div className="alert alert-danger">{pwError}</div>}
              <form onSubmit={handlePasswordChange}>
                <div className="mb-3">
                  <label className="form-label">Current Password</label>
                  <input type="password" className="form-control" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">New Password</label>
                  <input type="password" className="form-control" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} required />
                </div>
                <div className="mb-4">
                  <label className="form-label">Confirm New Password</label>
                  <input type="password" className="form-control" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} required />
                </div>
                <button type="submit" className="btn btn-primary" disabled={pwSaving}>
                  {pwSaving ? <><span className="spinner-border spinner-border-sm me-2"></span>Changing...</> : <><i className="bi bi-lock me-2"></i>Change Password</>}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentProfile;
