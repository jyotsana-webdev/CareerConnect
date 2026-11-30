const express = require('express');
const router = express.Router();
const { submitFeedback, getAllFeedback } = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public route to submit feedback
router.post('/', submitFeedback);

// Admin-only route to inspect feedback submissions
router.get('/', protect, authorize('admin'), getAllFeedback);

module.exports = router;
