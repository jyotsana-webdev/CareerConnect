const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    requirements: [{ type: String, trim: true }],
    responsibilities: [{ type: String, trim: true }],
    type: {
      type: String,
      enum: ['job', 'internship'],
      required: [true, 'Job type is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    isRemote: { type: Boolean, default: false },
    salaryMin: { type: Number },
    salaryMax: { type: Number },
    stipend: { type: String }, // For internships
    duration: { type: String }, // For internships (e.g., "3 months")
    experienceLevel: {
      type: String,
      enum: ['entry', 'mid', 'senior', 'any'],
      default: 'any',
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
    },
    skills: [{ type: String, trim: true }],
    deadline: { type: Date },
    openings: { type: Number, default: 1 },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: { type: Boolean, default: true },
    applicationCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Text index for search
jobSchema.index({ title: 'text', description: 'text', location: 'text', category: 'text' });

module.exports = mongoose.model('Job', jobSchema);
