const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

// ==========================================
// 1. DASHBOARD OVERVIEW & ANALYTICS
// ==========================================

// @desc    Get comprehensive admin stats from MongoDB
// @route   GET /api/admin/stats
// @access  Admin
const getAdminStats = async (req, res) => {
  try {
    const [
      totalStudents,
      totalRecruiters,
      totalAdmins,
      activeUsers,
      totalJobs,
      activeJobs,
      totalInternships,
      activeInternships,
      totalApplications,
      pendingApps,
      shortlistedApps,
      selectedApps,
      rejectedApps,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'recruiter' }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ isActive: true }),
      Job.countDocuments({ type: 'job' }),
      Job.countDocuments({ type: 'job', isActive: true }),
      Job.countDocuments({ type: 'internship' }),
      Job.countDocuments({ type: 'internship', isActive: true }),
      Application.countDocuments(),
      Application.countDocuments({ status: 'pending' }),
      Application.countDocuments({ status: 'shortlisted' }),
      Application.countDocuments({ status: 'selected' }),
      Application.countDocuments({ status: 'rejected' }),
    ]);

    // Aggregate category distribution for top job categories
    const categoriesAggregate = await Job.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    const categories = categoriesAggregate.map((c) => ({
      category: c._id || 'General',
      count: c.count,
    }));

    res.json({
      success: true,
      stats: {
        totalStudents,
        totalRecruiters,
        totalAdmins,
        totalUsers: totalStudents + totalRecruiters + totalAdmins,
        activeUsers,
        totalJobs,
        activeJobs,
        totalInternships,
        activeInternships,
        totalPostings: totalJobs + totalInternships,
        totalApplications,
        applicationsByStatus: {
          pending: pendingApps,
          shortlisted: shortlistedApps,
          selected: selectedApps,
          rejected: rejectedApps,
        },
        topCategories: categories,
      },
    });
  } catch (error) {
    console.error('getAdminStats error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching admin stats' });
  }
};

// @desc    Get real platform recent activity
// @route   GET /api/admin/activity
// @access  Admin
const getAdminActivity = async (req, res) => {
  try {
    const [recentStudents, recentRecruiters, recentJobs, recentApplications] = await Promise.all([
      User.find({ role: 'student' })
        .select('name email createdAt isActive')
        .sort('-createdAt')
        .limit(5),
      User.find({ role: 'recruiter' })
        .select('name email companyName createdAt isActive')
        .sort('-createdAt')
        .limit(5),
      Job.find()
        .populate('recruiter', 'name companyName')
        .select('title type location category createdAt isActive')
        .sort('-createdAt')
        .limit(5),
      Application.find()
        .populate('applicant', 'name email')
        .populate('job', 'title type location')
        .populate('recruiter', 'companyName name')
        .select('status createdAt')
        .sort('-createdAt')
        .limit(5),
    ]);

    res.json({
      success: true,
      activity: {
        recentStudents,
        recentRecruiters,
        recentJobs,
        recentApplications,
      },
    });
  } catch (error) {
    console.error('getAdminActivity error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching recent activity' });
  }
};

// ==========================================
// 2. STUDENT MANAGEMENT
// ==========================================

// @desc    Get all students with search, filters & pagination
// @route   GET /api/admin/students
// @access  Admin
const getStudents = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 10, sort = '-createdAt' } = req.query;
    const query = { role: 'student' };

    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(query);
    const rawStudents = await User.find(query)
      .select('-password')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Attach application count for each student
    const studentIds = rawStudents.map((s) => s._id);
    const appCounts = await Application.aggregate([
      { $match: { applicant: { $in: studentIds } } },
      { $group: { _id: '$applicant', count: { $sum: 1 } } },
    ]);
    const countsMap = new Map();
    appCounts.forEach((ac) => countsMap.set(ac._id.toString(), ac.count));

    const students = rawStudents.map((s) => ({
      ...s.toObject(),
      applicationsCount: countsMap.get(s._id.toString()) || 0,
    }));

    res.json({
      success: true,
      students,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error('getStudents error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching students' });
  }
};

// @desc    Get single student details with application history
// @route   GET /api/admin/students/:id
// @access  Admin
const getStudentById = async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' }).select('-password');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const applications = await Application.find({ applicant: student._id })
      .populate('job', 'title type location recruiter category')
      .populate('recruiter', 'companyName name')
      .sort('-createdAt');

    res.json({
      success: true,
      student,
      applications,
      applicationsCount: applications.length,
    });
  } catch (error) {
    console.error('getStudentById error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching student details' });
  }
};

// @desc    Toggle student active status
// @route   PATCH /api/admin/students/:id/status
// @access  Admin
const toggleStudentStatus = async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    student.isActive = req.body.isActive !== undefined ? req.body.isActive : !student.isActive;
    await student.save();

    res.json({
      success: true,
      message: `Student account ${student.isActive ? 'activated' : 'deactivated'} successfully`,
      student: {
        _id: student._id,
        name: student.name,
        email: student.email,
        isActive: student.isActive,
      },
    });
  } catch (error) {
    console.error('toggleStudentStatus error:', error.message);
    res.status(500).json({ success: false, message: 'Error updating student status' });
  }
};

// @desc    Delete student and cleanly remove related applications
// @route   DELETE /api/admin/students/:id
// @access  Admin
const deleteStudent = async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Clean up applications submitted by this student
    await Application.deleteMany({ applicant: student._id });
    await User.findByIdAndDelete(student._id);

    res.json({
      success: true,
      message: 'Student and associated applications deleted successfully',
    });
  } catch (error) {
    console.error('deleteStudent error:', error.message);
    res.status(500).json({ success: false, message: 'Error deleting student' });
  }
};

// ==========================================
// 3. RECRUITER MANAGEMENT
// ==========================================

// @desc    Get all recruiters with search, filters & pagination
// @route   GET /api/admin/recruiters
// @access  Admin
const getRecruiters = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 10, sort = '-createdAt' } = req.query;
    const query = { role: 'recruiter' };

    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { industry: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(query);
    const rawRecruiters = await User.find(query)
      .select('-password')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const recruiterIds = rawRecruiters.map((r) => r._id);

    // Compute job counts and applicant counts
    const [jobCounts, appCounts] = await Promise.all([
      Job.aggregate([
        { $match: { recruiter: { $in: recruiterIds } } },
        { $group: { _id: { recruiter: '$recruiter', type: '$type' }, count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $match: { recruiter: { $in: recruiterIds } } },
        { $group: { _id: '$recruiter', count: { $sum: 1 } } },
      ]),
    ]);

    const jobsMap = new Map();
    const internsMap = new Map();
    jobCounts.forEach((jc) => {
      if (jc._id && jc._id.recruiter) {
        const recId = jc._id.recruiter.toString();
        if (jc._id.type === 'job') jobsMap.set(recId, jc.count);
        if (jc._id.type === 'internship') internsMap.set(recId, jc.count);
      }
    });

    const appsMap = new Map();
    appCounts.forEach((ac) => {
      if (ac._id) {
        appsMap.set(ac._id.toString(), ac.count);
      }
    });

    const recruiters = rawRecruiters.map((r) => {
      const idStr = r._id.toString();
      const jobsCount = jobsMap.get(idStr) || 0;
      const internshipsCount = internsMap.get(idStr) || 0;
      return {
        ...r.toObject(),
        jobsCount,
        internshipsCount,
        totalPostings: jobsCount + internshipsCount,
        applicationsCount: appsMap.get(idStr) || 0,
      };
    });

    res.json({
      success: true,
      recruiters,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error('getRecruiters error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching recruiters' });
  }
};

// @desc    Get recruiter details with all their postings
// @route   GET /api/admin/recruiters/:id
// @access  Admin
const getRecruiterById = async (req, res) => {
  try {
    const recruiter = await User.findOne({ _id: req.params.id, role: 'recruiter' }).select('-password');
    if (!recruiter) {
      return res.status(404).json({ success: false, message: 'Recruiter not found' });
    }

    const [postings, applicationsCount] = await Promise.all([
      Job.find({ recruiter: recruiter._id }).sort('-createdAt'),
      Application.countDocuments({ recruiter: recruiter._id }),
    ]);

    res.json({
      success: true,
      recruiter,
      postings,
      totalPostings: postings.length,
      applicationsCount,
    });
  } catch (error) {
    console.error('getRecruiterById error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching recruiter details' });
  }
};

// @desc    Toggle recruiter active status
// @route   PATCH /api/admin/recruiters/:id/status
// @access  Admin
const toggleRecruiterStatus = async (req, res) => {
  try {
    const recruiter = await User.findOne({ _id: req.params.id, role: 'recruiter' });
    if (!recruiter) {
      return res.status(404).json({ success: false, message: 'Recruiter not found' });
    }

    recruiter.isActive = req.body.isActive !== undefined ? req.body.isActive : !recruiter.isActive;
    await recruiter.save();

    res.json({
      success: true,
      message: `Recruiter account ${recruiter.isActive ? 'activated' : 'deactivated'} successfully`,
      recruiter: {
        _id: recruiter._id,
        name: recruiter.name,
        companyName: recruiter.companyName,
        isActive: recruiter.isActive,
      },
    });
  } catch (error) {
    console.error('toggleRecruiterStatus error:', error.message);
    res.status(500).json({ success: false, message: 'Error updating recruiter status' });
  }
};

// @desc    Delete recruiter and cleanly clean up postings & applications
// @route   DELETE /api/admin/recruiters/:id
// @access  Admin
const deleteRecruiter = async (req, res) => {
  try {
    const recruiter = await User.findOne({ _id: req.params.id, role: 'recruiter' });
    if (!recruiter) {
      return res.status(404).json({ success: false, message: 'Recruiter not found' });
    }

    // Find all jobs by this recruiter to clean applications
    const jobs = await Job.find({ recruiter: recruiter._id }).select('_id');
    const jobIds = jobs.map((j) => j._id);

    await Application.deleteMany({
      $or: [{ recruiter: recruiter._id }, { job: { $in: jobIds } }],
    });
    await Job.deleteMany({ recruiter: recruiter._id });
    await User.findByIdAndDelete(recruiter._id);

    res.json({
      success: true,
      message: 'Recruiter, job postings, and associated applications deleted successfully',
    });
  } catch (error) {
    console.error('deleteRecruiter error:', error.message);
    res.status(500).json({ success: false, message: 'Error deleting recruiter' });
  }
};

// ==========================================
// 4. JOB MANAGEMENT
// ==========================================

// @desc    Get all jobs (type='job') for admin with filters & counts
// @route   GET /api/admin/jobs
// @access  Admin
const getAdminJobs = async (req, res) => {
  try {
    const { search, category, experienceLevel, status, page = 1, limit = 10, sort = '-createdAt' } = req.query;
    const query = { type: 'job' };

    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;
    if (category) query.category = { $regex: category, $options: 'i' };
    if (experienceLevel) query.experienceLevel = experienceLevel;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('recruiter', 'name email companyName companyLocation industry')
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
    console.error('getAdminJobs error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching jobs' });
  }
};

// @desc    Get single job details with applicants for admin
// @route   GET /api/admin/jobs/:id
// @access  Admin
const getAdminJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'recruiter',
      'name email companyName companyWebsite companyDescription companyLocation industry companySize'
    );
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    const applications = await Application.find({ job: job._id })
      .populate('applicant', 'name email phone location skills resumeLink')
      .sort('-createdAt');

    res.json({
      success: true,
      job,
      applications,
      applicationsCount: applications.length,
    });
  } catch (error) {
    console.error('getAdminJobById error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching job details' });
  }
};

// @desc    Toggle job active status
// @route   PATCH /api/admin/jobs/:id/status
// @access  Admin
const toggleJobStatus = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    job.isActive = req.body.isActive !== undefined ? req.body.isActive : !job.isActive;
    await job.save();

    res.json({
      success: true,
      message: `Job ${job.isActive ? 'activated' : 'disabled'} successfully`,
      job: {
        _id: job._id,
        title: job.title,
        isActive: job.isActive,
      },
    });
  } catch (error) {
    console.error('toggleJobStatus error:', error.message);
    res.status(500).json({ success: false, message: 'Error updating job status' });
  }
};

// @desc    Delete job posting and related applications
// @route   DELETE /api/admin/jobs/:id
// @access  Admin
const deleteAdminJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    await Application.deleteMany({ job: job._id });
    await Job.findByIdAndDelete(job._id);

    res.json({
      success: true,
      message: 'Job posting and related applications deleted successfully',
    });
  } catch (error) {
    console.error('deleteAdminJob error:', error.message);
    res.status(500).json({ success: false, message: 'Error deleting job' });
  }
};

// ==========================================
// 5. INTERNSHIP MANAGEMENT
// ==========================================

// @desc    Get all internships (type='internship') for admin
// @route   GET /api/admin/internships
// @access  Admin
const getAdminInternships = async (req, res) => {
  try {
    const { search, duration, location, status, page = 1, limit = 10, sort = '-createdAt' } = req.query;
    const query = { type: 'internship' };

    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;
    if (duration) query.duration = { $regex: duration, $options: 'i' };
    if (location) query.location = { $regex: location, $options: 'i' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Job.countDocuments(query);
    const internships = await Job.find(query)
      .populate('recruiter', 'name email companyName companyLocation industry')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      internships,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error('getAdminInternships error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching internships' });
  }
};

// @desc    Get single internship details with applicants for admin
// @route   GET /api/admin/internships/:id
// @access  Admin
const getAdminInternshipById = async (req, res) => {
  try {
    const internship = await Job.findOne({ _id: req.params.id, type: 'internship' }).populate(
      'recruiter',
      'name email companyName companyWebsite companyDescription companyLocation industry companySize'
    );
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    const applications = await Application.find({ job: internship._id })
      .populate('applicant', 'name email phone location skills resumeLink')
      .sort('-createdAt');

    res.json({
      success: true,
      internship,
      applications,
      applicationsCount: applications.length,
    });
  } catch (error) {
    console.error('getAdminInternshipById error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching internship details' });
  }
};

// @desc    Toggle internship active status
// @route   PATCH /api/admin/internships/:id/status
// @access  Admin
const toggleInternshipStatus = async (req, res) => {
  try {
    const internship = await Job.findOne({ _id: req.params.id, type: 'internship' });
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    internship.isActive = req.body.isActive !== undefined ? req.body.isActive : !internship.isActive;
    await internship.save();

    res.json({
      success: true,
      message: `Internship ${internship.isActive ? 'activated' : 'disabled'} successfully`,
      internship: {
        _id: internship._id,
        title: internship.title,
        isActive: internship.isActive,
      },
    });
  } catch (error) {
    console.error('toggleInternshipStatus error:', error.message);
    res.status(500).json({ success: false, message: 'Error updating internship status' });
  }
};

// @desc    Delete internship posting and related applications
// @route   DELETE /api/admin/internships/:id
// @access  Admin
const deleteAdminInternship = async (req, res) => {
  try {
    const internship = await Job.findOne({ _id: req.params.id, type: 'internship' });
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    await Application.deleteMany({ job: internship._id });
    await Job.findByIdAndDelete(internship._id);

    res.json({
      success: true,
      message: 'Internship posting and related applications deleted successfully',
    });
  } catch (error) {
    console.error('deleteAdminInternship error:', error.message);
    res.status(500).json({ success: false, message: 'Error deleting internship' });
  }
};

// ==========================================
// 6. APPLICATION MANAGEMENT
// ==========================================

// @desc    Get all applications with filters, search, and pagination
// @route   GET /api/admin/applications
// @access  Admin
const getAdminApplications = async (req, res) => {
  try {
    const { status, type, search, page = 1, limit = 10, sort = '-createdAt' } = req.query;
    const query = {};

    if (status && ['pending', 'shortlisted', 'rejected', 'selected'].includes(status)) {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Populate and query
    let applicationsQuery = Application.find(query)
      .populate('job', 'title type location category salaryMin salaryMax stipend duration openings')
      .populate('applicant', 'name email phone location skills resumeLink')
      .populate('recruiter', 'name companyName companyLocation')
      .sort(sort);

    let allApps = await applicationsQuery;

    // Filter by type or search in populated fields
    if (type && (type === 'job' || type === 'internship')) {
      allApps = allApps.filter((a) => a.job && a.job.type === type);
    }

    if (search) {
      const s = search.toLowerCase();
      allApps = allApps.filter((a) => {
        const studentName = a.applicant?.name?.toLowerCase() || '';
        const studentEmail = a.applicant?.email?.toLowerCase() || '';
        const jobTitle = a.job?.title?.toLowerCase() || '';
        const company = a.recruiter?.companyName?.toLowerCase() || '';
        return (
          studentName.includes(s) ||
          studentEmail.includes(s) ||
          jobTitle.includes(s) ||
          company.includes(s)
        );
      });
    }

    const total = allApps.length;
    const paginatedApps = allApps.slice(skip, skip + parseInt(limit));

    res.json({
      success: true,
      applications: paginatedApps,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error('getAdminApplications error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching applications' });
  }
};

// @desc    Get single application details for admin
// @route   GET /api/admin/applications/:id
// @access  Admin
const getAdminApplicationById = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('job')
      .populate('applicant', '-password')
      .populate('recruiter', '-password');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.json({ success: true, application });
  } catch (error) {
    console.error('getAdminApplicationById error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching application details' });
  }
};

// @desc    Update application status (Admin)
// @route   PATCH /api/admin/applications/:id/status
// @access  Admin
const updateAdminApplicationStatus = async (req, res) => {
  try {
    const { status, recruiterNote } = req.body;
    const validStatuses = ['pending', 'shortlisted', 'rejected', 'selected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value. Must be: pending, shortlisted, rejected, or selected',
      });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    application.status = status;
    if (recruiterNote !== undefined) application.recruiterNote = recruiterNote;
    await application.save();

    res.json({
      success: true,
      message: `Application status updated to '${status}' successfully`,
      application,
    });
  } catch (error) {
    console.error('updateAdminApplicationStatus error:', error.message);
    res.status(500).json({ success: false, message: 'Error updating application status' });
  }
};

// @desc    Delete application (Admin)
// @route   DELETE /api/admin/applications/:id
// @access  Admin
const deleteAdminApplication = async (req, res) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Decrement job applicationCount if field exists
    if (application.job) {
      await Job.findByIdAndUpdate(application.job, { $inc: { applicationCount: -1 } });
    }

    res.json({ success: true, message: 'Application deleted successfully' });
  } catch (error) {
    console.error('deleteAdminApplication error:', error.message);
    res.status(500).json({ success: false, message: 'Error deleting application' });
  }
};

// ==========================================
// 7. PLATFORM SETTINGS & SYSTEM STATUS
// ==========================================

// @desc    Get platform settings & system health info
// @route   GET /api/admin/settings
// @access  Admin
const getSystemSettings = async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const dbState = mongoose.connection.readyState;
    const dbStateText = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'][dbState] || 'Unknown';

    res.json({
      success: true,
      system: {
        platformName: 'CareerConnect – Job & Internship Portal',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        nodeVersion: process.version,
        databaseStatus: dbStateText,
        databaseHost: mongoose.connection.host || 'MongoDB Atlas',
        serverUptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date(),
        adminUser: {
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
        },
      },
    });
  } catch (error) {
    console.error('getSystemSettings error:', error.message);
    res.status(500).json({ success: false, message: 'Error fetching system settings' });
  }
};

module.exports = {
  // Stats & Activity
  getAdminStats,
  getAdminActivity,
  // Students
  getStudents,
  getStudentById,
  toggleStudentStatus,
  deleteStudent,
  // Recruiters
  getRecruiters,
  getRecruiterById,
  toggleRecruiterStatus,
  deleteRecruiter,
  // Jobs
  getAdminJobs,
  getAdminJobById,
  toggleJobStatus,
  deleteAdminJob,
  // Internships
  getAdminInternships,
  getAdminInternshipById,
  toggleInternshipStatus,
  deleteAdminInternship,
  // Applications
  getAdminApplications,
  getAdminApplicationById,
  updateAdminApplicationStatus,
  deleteAdminApplication,
  // Settings
  getSystemSettings,
};
