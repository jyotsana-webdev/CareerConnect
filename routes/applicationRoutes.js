const express = require('express');
const router = express.Router();
const {
  applyForJob, getMyApplications, getRecruiterApplications,
  updateApplicationStatus, getAllApplications, deleteApplication, checkApplication
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Student routes
router.post('/', protect, authorize('student'), applyForJob);
router.get('/my-applications', protect, authorize('student'), getMyApplications);
router.get('/check/:jobId', protect, authorize('student'), checkApplication);

// Recruiter routes
router.get('/recruiter-applications', protect, authorize('recruiter'), getRecruiterApplications);
router.put('/:id/status', protect, authorize('recruiter', 'admin'), updateApplicationStatus);

// Admin routes
router.get('/', protect, authorize('admin'), getAllApplications);
router.delete('/:id', protect, authorize('admin'), deleteApplication);

module.exports = router;
