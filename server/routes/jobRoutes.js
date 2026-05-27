const express = require('express');
const router = express.Router();
const { createJob, getJobs, getJob, updateJob, deleteJob, getAnalytics } = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');

// IMPORTANT: /analytics must be BEFORE /:id
// Otherwise Express treats "analytics" as the :id value
router.get('/analytics', protect, getAnalytics);

router.route('/')
  .get(protect, getJobs)
  .post(protect, createJob);

router.route('/:id')
  .get(protect, getJob)
  .patch(protect, updateJob)
  .delete(protect, deleteJob);

module.exports = router;