const express = require('express');
const router = express.Router();
const {
  getProfile, updateProfile, changePassword,
  getAllUsers, toggleUserStatus, deleteUser, getStats
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Private routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Admin routes
router.get('/stats', protect, authorize('admin'), getStats);
router.get('/', protect, authorize('admin'), getAllUsers);
router.put('/:id/toggle-status', protect, authorize('admin'), toggleUserStatus);
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
