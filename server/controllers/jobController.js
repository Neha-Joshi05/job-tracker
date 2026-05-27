const JobApplication = require('../models/JobApplication');

// POST /api/jobs — Create
const createJob = async (req, res) => {
  try {
    const job = await JobApplication.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: job });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// GET /api/jobs — Read all (with optional ?status=Applied&search=Google)
const getJobs = async (req, res) => {
  try {
    let query = { user: req.user._id }; // IMPORTANT: only return this user's jobs

    if (req.query.status && req.query.status !== 'All') {
      query.status = req.query.status;
    }

    // $regex with $options:'i' = case-insensitive search
    if (req.query.search) {
      query.$or = [
        { company: { $regex: req.query.search, $options: 'i' } },
        { role:    { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const jobs = await JobApplication.find(query).sort({ createdAt: -1 }); // newest first
    res.status(200).json({ success: true, count: jobs.length, data: jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/jobs/:id — Read one
const getJob = async (req, res) => {
  try {
    const job = await JobApplication.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    // Authorization check — only the owner can view their job
    if (job.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.status(200).json({ success: true, data: job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/jobs/:id — Update
const updateJob = async (req, res) => {
  try {
    let job = await JobApplication.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // new:true → returns updated doc. runValidators:true → applies schema rules on update
    job = await JobApplication.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: job });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE /api/jobs/:id — Delete
const deleteJob = async (req, res) => {
  try {
    const job = await JobApplication.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await job.deleteOne();
    res.status(200).json({ success: true, message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/jobs/analytics — Dashboard stats
const getAnalytics = async (req, res) => {
  try {
    // AGGREGATION PIPELINE — like SQL GROUP BY
    // $match filters, $group counts by status
    const stats = await JobApplication.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const total = await JobApplication.countDocuments({ user: req.user._id });

    const statusCounts = {};
    stats.forEach(s => { statusCounts[s._id] = s.count; });

    res.status(200).json({ success: true, data: { total, statusCounts } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createJob, getJobs, getJob, updateJob, deleteJob, getAnalytics };