const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Get all jobs/internships with search and filter
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res) => {
  try {
    const {
      type, search, location, category, experienceLevel,
      isRemote, duration, page = 1, limit = 10, sort = '-createdAt'
    } = req.query;

    const query = { isActive: true };

    if (type && (type === 'job' || type === 'internship')) query.type = type;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (category) query.category = { $regex: category, $options: 'i' };
    if (experienceLevel) query.experienceLevel = experienceLevel;
    if (duration) query.duration = { $regex: duration, $options: 'i' };
    if (isRemote === 'true') query.isRemote = true;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('recruiter', 'name companyName companyLocation industry')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      jobs,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error('Get jobs error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'recruiter', 'name email companyName companyWebsite companyDescription companyLocation industry companySize'
    );
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create job/internship
// @route   POST /api/jobs
// @access  Recruiter
const createJob = async (req, res) => {
  try {
    const {
      title, description, requirements, responsibilities,
      type, location, isRemote, salaryMin, salaryMax, stipend,
      duration, experienceLevel, category, skills, deadline, openings
    } = req.body;

    if (!title || !description || !type || !location) {
      return res.status(400).json({ success: false, message: 'Title, description, type and location are required' });
    }

    const job = await Job.create({
      title, description, requirements, responsibilities,
      type, location, isRemote, salaryMin, salaryMax, stipend,
      duration, experienceLevel, category, skills, deadline, openings,
      recruiter: req.user._id,
    });

    res.status(201).json({ success: true, message: 'Job posted successfully', job });
  } catch (error) {
    console.error('Create job error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Recruiter (owner only)
const updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    // Ensure recruiter owns this job
    if (job.recruiter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this job' });
    }

    const allowedUpdates = [
      'title', 'description', 'requirements', 'responsibilities',
      'location', 'isRemote', 'salaryMin', 'salaryMax', 'stipend',
      'duration', 'experienceLevel', 'category', 'skills', 'deadline',
      'openings', 'isActive'
    ];

    const updates = {};
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    job = await Job.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    res.json({ success: true, message: 'Job updated successfully', job });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Recruiter (owner) or Admin
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    if (job.recruiter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this job' });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get recruiter's own jobs
// @route   GET /api/jobs/my-jobs
// @access  Recruiter
const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id }).sort('-createdAt');
    res.json({ success: true, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get featured/recent jobs for homepage
// @route   GET /api/jobs/featured
// @access  Public
const getFeaturedJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true })
      .populate('recruiter', 'name companyName')
      .sort('-createdAt')
      .limit(6);
    res.json({ success: true, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getJobs, getJobById, createJob, updateJob, deleteJob, getMyJobs, getFeaturedJobs };
