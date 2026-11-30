import { useState } from 'react';
import API from '../utils/api';

const SUBJECT_OPTIONS = [
  'General Portal Inquiry',
  'Account & Login Assistance',
  'Job / Internship Posting Assistance',
  'Application & Recruitment Query',
  'Feature Suggestion or Enhancement',
  'Report a Technical Bug',
  'Institutional / University Partnership',
  'Other Inquiries',
];

const FEEDBACK_TYPES = [
  'General Inquiry',
  'Suggestion',
  'Complaint',
  'Technical Issue',
];

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    feedbackType: 'General Inquiry',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Client-side validation function
  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required.';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters long.';
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please provide a valid email address.';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Please select a subject.';
    }

    if (!formData.feedbackType) {
      newErrors.feedbackType = 'Please select a feedback type.';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required.';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters long.';
    } else if (formData.message.trim().length > 3000) {
      newErrors.message = 'Message cannot exceed 3000 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear field-specific error as user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (errorMessage) {
      setErrorMessage('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');

    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      const response = await API.post('/feedback', {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        subject: formData.subject.trim(),
        feedbackType: formData.feedbackType,
        message: formData.message.trim(),
      });

      if (response.data && response.data.success) {
        setSuccessMessage(
          response.data.message ||
            `Thank you, ${formData.name}! Your message has been received and stored in our database. Our team will review it shortly.`
        );
        // Reset form
        setFormData({
          name: '',
          email: '',
          subject: '',
          feedbackType: 'General Inquiry',
          message: '',
        });
        setErrors({});
      } else {
        setErrorMessage(response.data?.message || 'Failed to submit feedback. Please try again.');
      }
    } catch (err) {
      console.error('Contact submission error:', err);
      const msg =
        err.response?.data?.message ||
        'Unable to submit feedback. Please check that the backend server is running and database is connected.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetForm = () => {
    setSuccessMessage('');
    setErrorMessage('');
    setFormData({
      name: '',
      email: '',
      subject: '',
      feedbackType: 'General Inquiry',
      message: '',
    });
    setErrors({});
  };

  return (
    <div style={{ minHeight: '85vh', background: 'var(--light-bg)' }}>
      {/* ===== HERO SECTION ===== */}
      <section className="page-header text-center py-5">
        <div className="container">
          <span
            className="section-label mb-3 d-inline-block"
            style={{ background: 'rgba(245, 158, 11, 0.2)', color: 'var(--accent)' }}
          >
            <i className="bi bi-chat-square-quote-fill me-1"></i>Contact & Feedback
          </span>
          <h1 className="fw-bold mb-3 text-white display-5">
            We'd Love to <span className="text-warning">Hear From You</span>
          </h1>
          <p className="lead opacity-80 mb-0" style={{ maxWidth: '650px', margin: '0 auto' }}>
            Have a question, feedback, or suggestion? Whether you're a student, job seeker, or
            recruiter, our team is here to assist and continuously improve your experience.
          </p>
        </div>
      </section>

      {/* ===== 3 CONTACT CHANNELS CARDS ===== */}
      <section className="py-5" style={{ background: 'white' }}>
        <div className="container">
          <div className="row g-4 justify-content-center">
            {/* 1. General Inquiries */}
            <div className="col-md-6 col-lg-4">
              <div
                className="card h-100 border-0 shadow-sm p-4 text-center transition-all"
                style={{ borderRadius: '18px', borderTop: '4px solid #2563eb' }}
              >
                <div
                  className="mx-auto mb-3"
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '16px',
                    background: 'rgba(37, 99, 235, 0.1)',
                    color: '#2563eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.75rem',
                  }}
                >
                  <i className="bi bi-chat-dots-fill"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">General Inquiries</h5>
                <p className="text-muted small mb-3 flex-grow-1" style={{ lineHeight: '1.6' }}>
                  Have questions about CareerConnect features, profile verification, or company
                  partnerships? We're ready to help.
                </p>
                <div className="p-2 rounded-3 bg-light small mb-2">
                  <i className="bi bi-envelope-fill text-primary me-2"></i>
                  <strong className="text-dark">info@careerconnect.com</strong>
                </div>
                <small className="text-muted">Response within 24 hours</small>
              </div>
            </div>

            {/* 2. Technical Support */}
            <div className="col-md-6 col-lg-4">
              <div
                className="card h-100 border-0 shadow-sm p-4 text-center transition-all"
                style={{ borderRadius: '18px', borderTop: '4px solid #10b981' }}
              >
                <div
                  className="mx-auto mb-3"
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '16px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    color: '#10b981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.75rem',
                  }}
                >
                  <i className="bi bi-headset"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">Technical Support</h5>
                <p className="text-muted small mb-3 flex-grow-1" style={{ lineHeight: '1.6' }}>
                  Facing login issues, resume upload errors, application submission bugs, or portal
                  glitches? Contact our support team.
                </p>
                <div className="p-2 rounded-3 bg-light small mb-2">
                  <i className="bi bi-wrench-adjustable-circle-fill text-success me-2"></i>
                  <strong className="text-dark">support@careerconnect.com</strong>
                </div>
                <small className="text-muted">Mon - Fri: 9:00 AM - 6:00 PM IST</small>
              </div>
            </div>

            {/* 3. Feedback & Suggestions */}
            <div className="col-md-6 col-lg-4">
              <div
                className="card h-100 border-0 shadow-sm p-4 text-center transition-all"
                style={{ borderRadius: '18px', borderTop: '4px solid #f59e0b' }}
              >
                <div
                  className="mx-auto mb-3"
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '16px',
                    background: 'rgba(245, 158, 11, 0.15)',
                    color: '#f59e0b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.75rem',
                  }}
                >
                  <i className="bi bi-lightbulb-fill"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">Feedback & Suggestions</h5>
                <p className="text-muted small mb-3 flex-grow-1" style={{ lineHeight: '1.6' }}>
                  Your ideas shape CareerConnect! Recommend new tools, report student UX pain
                  points, or suggest recruiter enhancements.
                </p>
                <div className="p-2 rounded-3 bg-light small mb-2">
                  <i className="bi bi-stars text-warning me-2"></i>
                  <strong className="text-dark">feedback@careerconnect.com</strong>
                </div>
                <small className="text-muted">Every recommendation is reviewed</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FORM & INFO SECTION ===== */}
      <section className="section-padding" style={{ background: 'var(--light-bg)' }}>
        <div className="container">
          <div className="row g-5 align-items-start">
            {/* Form Column */}
            <div className="col-lg-7">
              <div className="card border-0 shadow-sm p-4 p-md-5" style={{ borderRadius: '20px' }}>
                <div className="d-flex align-items-center gap-2 mb-2">
                  <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2">
                    <i className="bi bi-send-fill me-1"></i>Send Us a Message
                  </span>
                </div>
                <h3 className="fw-bold text-dark mb-2">Share Your Inquiry or Feedback</h3>
                <p className="text-muted small mb-4">
                  Please fill in the details below. Our team reads every submission and responds
                  within 1-2 business days.
                </p>

                {/* Success Notification */}
                {successMessage && (
                  <div className="alert alert-success d-flex align-items-start gap-3 p-3 mb-4 rounded-3 shadow-sm">
                    <i className="bi bi-check-circle-fill text-success fs-4 mt-1"></i>
                    <div className="flex-grow-1">
                      <strong className="d-block mb-1">Submission Successful!</strong>
                      <span className="small">{successMessage}</span>
                      <div className="mt-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success"
                          onClick={handleResetForm}
                        >
                          <i className="bi bi-arrow-repeat me-1"></i>Send Another Message
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Error Notification */}
                {errorMessage && (
                  <div className="alert alert-danger d-flex align-items-start gap-3 p-3 mb-4 rounded-3 shadow-sm">
                    <i className="bi bi-exclamation-triangle-fill text-danger fs-4 mt-1"></i>
                    <div className="flex-grow-1">
                      <strong className="d-block mb-1">Submission Error</strong>
                      <span className="small">{errorMessage}</span>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-3">
                    {/* Full Name */}
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">
                        Full Name <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="bi bi-person text-muted"></i>
                        </span>
                        <input
                          type="text"
                          name="name"
                          className={`form-control border-start-0 ps-0 ${
                            errors.name ? 'is-invalid' : ''
                          }`}
                          placeholder="e.g. Rahul Sharma"
                          value={formData.name}
                          onChange={handleChange}
                          disabled={loading}
                        />
                      </div>
                      {errors.name && <div className="text-danger small mt-1">{errors.name}</div>}
                    </div>

                    {/* Email Address */}
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">
                        Email Address <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="bi bi-envelope text-muted"></i>
                        </span>
                        <input
                          type="email"
                          name="email"
                          className={`form-control border-start-0 ps-0 ${
                            errors.email ? 'is-invalid' : ''
                          }`}
                          placeholder="name@example.com"
                          value={formData.email}
                          onChange={handleChange}
                          disabled={loading}
                        />
                      </div>
                      {errors.email && <div className="text-danger small mt-1">{errors.email}</div>}
                    </div>

                    {/* Subject Dropdown */}
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">
                        Subject <span className="text-danger">*</span>
                      </label>
                      <select
                        name="subject"
                        className={`form-select ${errors.subject ? 'is-invalid' : ''}`}
                        value={formData.subject}
                        onChange={handleChange}
                        disabled={loading}
                      >
                        <option value="">Select a Subject...</option>
                        {SUBJECT_OPTIONS.map((sub) => (
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))}
                      </select>
                      {errors.subject && (
                        <div className="text-danger small mt-1">{errors.subject}</div>
                      )}
                    </div>

                    {/* Feedback Type Dropdown */}
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">
                        Feedback Type <span className="text-danger">*</span>
                      </label>
                      <select
                        name="feedbackType"
                        className={`form-select ${errors.feedbackType ? 'is-invalid' : ''}`}
                        value={formData.feedbackType}
                        onChange={handleChange}
                        disabled={loading}
                      >
                        {FEEDBACK_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      {errors.feedbackType && (
                        <div className="text-danger small mt-1">{errors.feedbackType}</div>
                      )}
                    </div>

                    {/* Message */}
                    <div className="col-12">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <label className="form-label small fw-semibold mb-0">
                          Your Message <span className="text-danger">*</span>
                        </label>
                        <span className="text-muted small" style={{ fontSize: '0.75rem' }}>
                          {formData.message.length} / 3000 chars
                        </span>
                      </div>
                      <textarea
                        name="message"
                        rows={5}
                        className={`form-control ${errors.message ? 'is-invalid' : ''}`}
                        placeholder="Please describe your query, feedback, or suggestion in detail..."
                        value={formData.message}
                        onChange={handleChange}
                        maxLength={3000}
                        disabled={loading}
                      ></textarea>
                      {errors.message && (
                        <div className="text-danger small mt-1">{errors.message}</div>
                      )}
                    </div>

                    {/* Submit Button */}
                    <div className="col-12 mt-4">
                      <button
                        type="submit"
                        className="btn btn-primary px-5 py-2 fw-semibold d-inline-flex align-items-center gap-2"
                        disabled={loading}
                        style={{ borderRadius: '10px' }}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status"></span>
                            <span>Submitting to Database...</span>
                          </>
                        ) : (
                          <>
                            <i className="bi bi-send-fill"></i>
                            <span>Submit Feedback</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            {/* Info & FAQ Sidebar Column */}
            <div className="col-lg-5">
              {/* Campus & Recruiter Office Card */}
              <div
                className="card border-0 shadow-sm p-4 mb-4 text-white"
                style={{
                  background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-mid) 100%)',
                  borderRadius: '20px',
                }}
              >
                <div className="d-flex align-items-center gap-2 mb-3">
                  <div
                    className="brand-icon"
                    style={{ width: '40px', height: '40px', fontSize: '1.2rem' }}
                  >
                    <i className="bi bi-geo-alt-fill"></i>
                  </div>
                  <div>
                    <h5 className="fw-bold mb-0 text-white">CareerConnect HQ</h5>
                    <small className="text-warning">Placement & Support Cell</small>
                  </div>
                </div>

                <p className="opacity-80 small mb-3" style={{ lineHeight: '1.7' }}>
                  CareerConnect Portal Operations, Academic Placement Cell & Corporate Recruitment
                  Affairs.
                </p>

                <div className="border-top border-secondary border-opacity-50 pt-3">
                  <div className="d-flex align-items-start gap-2 mb-2 small">
                    <i className="bi bi-building text-warning mt-1"></i>
                    <span className="opacity-90">
                      Tech Park Tower, Outer Ring Road, Bengaluru, Karnataka, India
                    </span>
                  </div>
                  <div className="d-flex align-items-center gap-2 mb-2 small">
                    <i className="bi bi-telephone-fill text-warning"></i>
                    <span className="opacity-90">+91 (080) 4567-8900</span>
                  </div>
                  <div className="d-flex align-items-center gap-2 small">
                    <i className="bi bi-clock-fill text-warning"></i>
                    <span className="opacity-90">Monday – Saturday, 9:00 AM – 6:00 PM IST</span>
                  </div>
                </div>
              </div>

              {/* Frequently Asked Inquiries */}
              <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '20px' }}>
                <h5 className="fw-bold mb-3 text-dark">
                  <i className="bi bi-question-circle-fill text-primary me-2"></i>Quick Help & FAQs
                </h5>

                <div className="accordion accordion-flush" id="faqAccordion">
                  <div className="accordion-item border-bottom mb-2">
                    <h2 className="accordion-header" id="faqOne">
                      <button
                        className="accordion-button collapsed px-0 fw-semibold text-dark small"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#collapseOne"
                        aria-expanded="false"
                      >
                        How do I track my submitted applications?
                      </button>
                    </h2>
                    <div id="collapseOne" className="accordion-collapse collapse">
                      <div className="accordion-body px-0 text-muted small">
                        Log in to your Student account and navigate to <strong>My Applications</strong>.
                        You will see real-time updates: Pending, Shortlisted, Selected, or Rejected.
                      </div>
                    </div>
                  </div>

                  <div className="accordion-item border-bottom mb-2">
                    <h2 className="accordion-header" id="faqTwo">
                      <button
                        className="accordion-button collapsed px-0 fw-semibold text-dark small"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#collapseTwo"
                        aria-expanded="false"
                      >
                        Are internship stipends guaranteed?
                      </button>
                    </h2>
                    <div id="collapseTwo" className="accordion-collapse collapse">
                      <div className="accordion-body px-0 text-muted small">
                        Yes, CareerConnect requires recruiters to state exact stipend amounts or
                        markings clearly on every internship listing before publication.
                      </div>
                    </div>
                  </div>

                  <div className="accordion-item">
                    <h2 className="accordion-header" id="faqThree">
                      <button
                        className="accordion-button collapsed px-0 fw-semibold text-dark small"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#collapseThree"
                        aria-expanded="false"
                      >
                        How can companies register to hire?
                      </button>
                    </h2>
                    <div id="collapseThree" className="accordion-collapse collapse">
                      <div className="accordion-body px-0 text-muted small">
                        Recruiters can select "Recruiter / Company" on the Registration page to create
                        an employer dashboard and begin posting jobs immediately.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Privacy Pledge */}
                <div
                  className="mt-4 p-3 rounded-3"
                  style={{ background: 'rgba(37, 99, 235, 0.05)', border: '1px dashed #2563eb' }}
                >
                  <div className="d-flex align-items-center gap-2 mb-1 text-primary fw-semibold small">
                    <i className="bi bi-shield-lock-fill"></i>
                    <span>Privacy & Trust Guarantee</span>
                  </div>
                  <p className="text-muted small mb-0" style={{ fontSize: '0.8rem' }}>
                    Your feedback and contact details are securely managed. We never sell or share
                    applicant or recruiter information with third-party advertisers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
