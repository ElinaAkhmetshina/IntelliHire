const express = require('express');
const router  = express.Router();
const { getJobs, getJob, createJob, updateJob, deleteJob } = require('../controllers/job.controller');
const { protect }      = require('../middleware/auth.middleware');
const { requireRole }  = require('../middleware/roleGuard.middleware');

// Both roles can list and view jobs
router.get('/',    protect, getJobs);
router.get('/:id', protect, getJob);

// Only HR can create, edit, delete
router.post('/',         protect, requireRole('hr'), createJob);
router.patch('/:id',     protect, requireRole('hr'), updateJob);
router.delete('/:id',    protect, requireRole('hr'), deleteJob);

module.exports = router;
