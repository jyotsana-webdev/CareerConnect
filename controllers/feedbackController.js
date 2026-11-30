const Feedback = require('../models/Feedback');
const mongoose = require('mongoose');

// @desc    Submit feedback or contact inquiry
// @route   POST /api/feedback
// @access  Public
const submitFeedback = async (req, res) => {
  try {
    const { name, email, subject, feedbackType, message } = req.body;

    // Field existence validation
    if (!name || !email || !subject || !feedbackType || !message) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required. Please provide your name, email, subject, feedback type, and message.',
      });
    }

    // Name validation
    if (typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Name must be at least 2 characters long.',
      });
    }

    // Email format validation
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    // Feedback type validation
    const validTypes = ['Suggestion', 'Complaint', 'Technical Issue', 'General Inquiry'];
    if (!validTypes.includes(feedbackType)) {
      return res.status(400).json({
        success: false,
        message: `Feedback type must be one of: ${validTypes.join(', ')}`,
      });
    }

    // Message length validation
    if (typeof message !== 'string' || message.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Message must be at least 10 characters long.',
      });
    }

    if (message.trim().length > 3000) {
      return res.status(400).json({
        success: false,
        message: 'Message cannot exceed 3000 characters.',
      });
    }

    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database service is currently unavailable. Please check backend MongoDB configuration in .env.',
      });
    }

    // Save to MongoDB
    const feedback = await Feedback.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      feedbackType,
      message: message.trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your feedback has been received and stored successfully.',
      data: {
        id: feedback._id,
        name: feedback.name,
        subject: feedback.subject,
        feedbackType: feedback.feedbackType,
        createdAt: feedback.createdAt,
      },
    });
  } catch (error) {
    console.error('Submit feedback error:', error.message);
    res.status(500).json({
      success: false,
      message: 'An error occurred while saving your feedback. Please try again.',
    });
  }
};

// @desc    Get all feedback entries (Admin)
// @route   GET /api/feedback
// @access  Private (Admin)
const getAllFeedback = async (req, res) => {
  try {
    const { feedbackType, status, page = 1, limit = 20 } = req.query;
    const query = {};

    if (feedbackType) query.feedbackType = feedbackType;
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Feedback.countDocuments(query);
    const feedbacks = await Feedback.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      feedbacks,
    });
  } catch (error) {
    console.error('Get feedback error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving feedback.',
    });
  }
};

module.exports = { submitFeedback, getAllFeedback };
