const Application = require('../models/Application');
const Job = require('../models/Job');

// @desc    Apply for a job
// @route   POST /api/applications
// @access  Student
const applyForJob = async (req, res) => {
  try {
    const { jobId, coverLetter, resumeLink } = req.body;

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'Job ID is required' });
    }

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (!job.isActive) return res.status(400).json({ success: false, message: 'This job posting is no longer active' });

    // Check duplicate application
    const existing = await Application.findOne({ job: jobId, applicant: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already applied for this job' });
    }

    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      recruiter: job.recruiter,
      coverLetter,
      resumeLink: resumeLink || req.user.resumeLink,
    });

    // Increment application count on job
    await Job.findByIdAndUpdate(jobId, { $inc: { applicationCount: 1 } });

    const populated = await Application.findById(application._id)
      .populate('job', 'title type location')
      .populate('recruiter', 'name companyName');

    res.status(201).json({ success: true, message: 'Application submitted successfully', application: populated });
  } catch (error) {
    console.error('Apply error:', error.message);
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'You have already applied for this job' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get student's own applications
// @route   GET /api/applications/my-applications
// @access  Student
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('job', 'title type location category recruiter isActive')
      .populate({ path: 'job', populate: { path: 'recruiter', select: 'name companyName' } })
      .sort('-createdAt');

    res.json({ success: true, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get applications for recruiter's jobs
// @route   GET /api/applications/recruiter-applications
// @access  Recruiter
const getRecruiterApplications = async (req, res) => {
  try {
    const { jobId, status } = req.query;
    const query = { recruiter: req.user._id };
    if (jobId) query.job = jobId;
    if (status) query.status = status;

    const applications = await Application.find(query)
      .populate('job', 'title type location')
      .populate('applicant', 'name email phone location bio skills education experience resumeLink')
      .sort('-createdAt');

    res.json({ success: true, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update application status (Recruiter)
// @route   PUT /api/applications/:id/status
// @access  Recruiter
const updateApplicationStatus = async (req, res) => {
  try {
    const { status, recruiterNote } = req.body;
    const validStatuses = ['pending', 'shortlisted', 'rejected', 'selected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

    if (application.recruiter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    application.status = status;
    if (recruiterNote !== undefined) application.recruiterNote = recruiterNote;
    await application.save();

    res.json({ success: true, message: 'Application status updated', application });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get all applications (Admin)
// @route   GET /api/applications
// @access  Admin
const getAllApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Application.countDocuments(query);
    const applications = await Application.find(query)
      .populate('job', 'title type location')
      .populate('applicant', 'name email')
      .populate('recruiter', 'name companyName')
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit));

    res.json({ success: true, applications, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete application (Admin)
// @route   DELETE /api/applications/:id
// @access  Admin
const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, message: 'Application deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Check if user already applied
// @route   GET /api/applications/check/:jobId
// @access  Student
const checkApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      job: req.params.jobId,
      applicant: req.user._id,
    });
    res.json({ success: true, hasApplied: !!application, application });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  applyForJob, getMyApplications, getRecruiterApplications,
  updateApplicationStatus, getAllApplications, deleteApplication, checkApplication
};
