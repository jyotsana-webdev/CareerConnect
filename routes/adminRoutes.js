const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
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
} = require('../controllers/adminController');

// All admin routes require valid authentication and role='admin'
router.use(protect);
router.use(authorize('admin'));

// Stats & Activity
router.get('/stats', getAdminStats);
router.get('/activity', getAdminActivity);

// Students
router.get('/students', getStudents);
router.get('/students/:id', getStudentById);
router.patch('/students/:id/status', toggleStudentStatus);
router.put('/students/:id/status', toggleStudentStatus);
router.delete('/students/:id', deleteStudent);

// Recruiters
router.get('/recruiters', getRecruiters);
router.get('/recruiters/:id', getRecruiterById);
router.patch('/recruiters/:id/status', toggleRecruiterStatus);
router.put('/recruiters/:id/status', toggleRecruiterStatus);
router.delete('/recruiters/:id', deleteRecruiter);

// Jobs
router.get('/jobs', getAdminJobs);
router.get('/jobs/:id', getAdminJobById);
router.patch('/jobs/:id/status', toggleJobStatus);
router.put('/jobs/:id/status', toggleJobStatus);
router.delete('/jobs/:id', deleteAdminJob);

// Internships
router.get('/internships', getAdminInternships);
router.get('/internships/:id', getAdminInternshipById);
router.patch('/internships/:id/status', toggleInternshipStatus);
router.put('/internships/:id/status', toggleInternshipStatus);
router.delete('/internships/:id', deleteAdminInternship);

// Applications
router.get('/applications', getAdminApplications);
router.get('/applications/:id', getAdminApplicationById);
router.patch('/applications/:id/status', updateAdminApplicationStatus);
router.put('/applications/:id/status', updateAdminApplicationStatus);
router.delete('/applications/:id', deleteAdminApplication);

// Settings
router.get('/settings', getSystemSettings);

module.exports = router;
