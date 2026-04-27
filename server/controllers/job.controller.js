const Job = require('../models/Job.model');

// GET /api/jobs  — list all open jobs (applicants) or all jobs by this HR
const getJobs = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role === 'hr') {
      // HR sees only their own postings
      filter.createdBy = req.user._id;
    } else {
      // Applicants see only open jobs
      filter.status = 'open';
    }

    const jobs = await Job.find(filter)
      .populate('createdBy', 'firstName lastName company')
      .sort({ createdAt: -1 });

    res.json({ jobs });
  } catch (err) {
    next(err);
  }
};

// GET /api/jobs/:id  — single job detail
const getJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('createdBy', 'firstName lastName company');
    if (!job) return res.status(404).json({ message: 'Job not found.' });
    res.json({ job });
  } catch (err) {
    next(err);
  }
};

// POST /api/jobs  — HR creates a new job
const createJob = async (req, res, next) => {
  try {
    const { title, description, requirements, location, salaryRange } = req.body;

    const job = await Job.create({
      title, description, requirements, location, salaryRange,
      createdBy: req.user._id,
    });

    res.status(201).json({ job });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/jobs/:id  — HR edits their job
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    // Only the HR who created it can edit it
    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own job postings.' });
    }

    const allowed = ['title', 'description', 'requirements', 'location', 'salaryRange', 'status'];
    allowed.forEach(field => {
      if (req.body[field] !== undefined) job[field] = req.body[field];
    });

    await job.save();
    res.json({ job });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/jobs/:id  — HR deletes their job
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own job postings.' });
    }

    await job.deleteOne();
    res.json({ message: 'Job deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getJobs, getJob, createJob, updateJob, deleteJob };
