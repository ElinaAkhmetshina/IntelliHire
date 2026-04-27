const express = require('express');
const router  = express.Router();
const {
  applyToJob,
  getApplicantsForJob,
  getMyApplications,
  updateStatus,
  screenAllApplicants,
  summariseApplicant,
  getApplicationById,
} = require('../controllers/application.controller');
const { protect }      = require('../middleware/auth.middleware');
const { requireRole }  = require('../middleware/roleGuard.middleware');
const { uploadResume } = require('../config/cloudinary');

// Applicant: submit a resume (multipart/form-data with file field "resume")
router.post('/', protect, requireRole('applicant'), uploadResume.single('resume'), applyToJob);

// Applicant: view their own applications
router.get('/my', protect, requireRole('applicant'), getMyApplications);

// HR: view all applicants for a job (with AI results attached)
router.get('/job/:jobId', protect, requireRole('hr'), getApplicantsForJob);

// HR: trigger AI screening for all applicants on a job
router.post('/job/:jobId/screen', protect, requireRole('hr'), screenAllApplicants);

// HR: update application status (reviewed / shortlisted / rejected)
router.patch('/:id/status', protect, requireRole('hr'), updateStatus);

// HR: generate AI summary for one applicant
router.post('/:id/summarise', protect, requireRole('hr'), summariseApplicant);

router.get('/:id', protect, requireRole('hr'), getApplicationById);

module.exports = router;
