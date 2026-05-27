const mongoose = require('mongoose');

const JobApplicationSchema = new mongoose.Schema(
  {
    // ObjectId reference — links job to a specific user (like a foreign key)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    company:  { type: String, required: true, trim: true },
    role:     { type: String, required: true, trim: true },

    // enum restricts which values are allowed — DB-level validation
    status: {
      type: String,
      enum: ['Applied', 'OA', 'Interview', 'Offer', 'Rejected', 'Withdrawn'],
      default: 'Applied'
    },
    location:      { type: String },
    jobUrl:        { type: String },
    salary:        { type: String },
    source: {
      type: String,
      enum: ['LinkedIn', 'Naukri', 'Indeed', 'Company Website', 'Referral', 'Other'],
      default: 'LinkedIn'
    },
    appliedDate:   { type: Date, default: Date.now },
    interviewDate: { type: Date },
    notes:         { type: String, maxlength: 1000 },
    skills:        [String]  // array of strings: ["React", "Node", "MongoDB"]
  },
  { timestamps: true }
);

// INDEX — speeds up queries filtering by user
// Without index: MongoDB scans ALL documents. With index: O(log n) lookup
JobApplicationSchema.index({ user: 1 });

module.exports = mongoose.model('JobApplication', JobApplicationSchema);