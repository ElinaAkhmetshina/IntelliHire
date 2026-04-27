const Application = require('../models/Application.model');
const Job         = require('../models/Job.model');
const AIResult    = require('../models/AIResult.model');
const { screenResume, generateSummary } = require('../services/screeningAI.service');
const { extractText }                   = require('../services/resumeParser.service');
const { cloudinary }                    = require('../config/cloudinary');

// Helper: detect file type from mimetype
const getFileType = (mimetype) => {
  if (mimetype === 'application/pdf') return 'pdf';
  if (mimetype === 'application/msword') return 'doc';
  if (mimetype.includes('wordprocessingml')) return 'docx';
  return 'image';
};

const applyToJob = async (req, res, next) => {
  try {
    const { jobId } = req.body;
    if (!req.file) return res.status(400).json({ message: 'File required' });

    const fileType = getFileType(req.file.mimetype);

    // 1. Extract text immediately from the buffer
    const resumeText = await extractText(req.file.buffer, fileType); 

    // 2. Upload to Cloudinary with the correct headers
    const uploadPromise = new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { 
            folder: 'intellihire/resumes', 
            resource_type: 'raw', // Critical for Word docs
            public_id: `${Date.now()}_${req.file.originalname}`,
            content_disposition: `attachment; filename="${req.file.originalname}"` 
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.end(req.file.buffer);
    });

    const cloudinaryResult = await uploadPromise;

    // 3. Save everything to MongoDB
    const application = await Application.create({
      jobId,
      applicantId: req.user._id,
      resumeUrl: cloudinaryResult.secure_url,
      resumeText, // Now saving the extracted words!
      fileType
    });

    res.status(201).json({ application });
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/job/:jobId — HR views all applicants for a job
const getApplicantsForJob = async (req, res, next) => {
  try {
    const applications = await Application.find({ jobId: req.params.jobId })
      .populate('applicantId', 'firstName lastName email phone skills education experience avatarUrl')
      .sort({ createdAt: -1 });

    const appIds = applications.map(a => a._id);
    const aiResults = await AIResult.find({ applicationId: { $in: appIds } });
    const aiMap = {};
    aiResults.forEach(r => { aiMap[r.applicationId.toString()] = r; });

    const enriched = applications.map(app => ({
      ...app.toJSON(),
      aiResult: aiMap[app._id.toString()] || null,
    }));

    enriched.sort((a, b) => {
      if (a.aiResult && b.aiResult) return b.aiResult.score - a.aiResult.score;
      if (a.aiResult) return -1;
      if (b.aiResult) return 1;
      return 0;
    });

    res.json({ applications: enriched });
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/my — applicant views their own applications
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicantId: req.user._id })
      .populate('jobId', 'title location status company')
      .sort({ createdAt: -1 });
    res.json({ applications });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/applications/:id/status — HR updates application status
const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'reviewed', 'shortlisted', 'rejected'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!application) return res.status(404).json({ message: 'Application not found.' });

    res.json({ application });
  } catch (err) {
    next(err);
  }
};

// POST /api/applications/job/:jobId/screen — HR triggers AI screening
const screenAllApplicants = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden.' });
    }

    const applications = await Application.find({ jobId: job._id })
      .populate('applicantId', 'firstName lastName skills education experience');

    if (applications.length === 0) {
      return res.status(400).json({ message: 'No applications to screen.' });
    }

    const results = [];

    for (const app of applications) {
      const existing = await AIResult.findOne({ applicationId: app._id });
      if (existing && !req.body.force) {
        results.push(existing);
        continue;
      }

      // Use either the stored text or extract it from the URL if needed
      const resumeText = app.resumeText || await extractText(app.resumeUrl, app.fileType);

      const aiData = await screenResume({
        resumeText,
        jobTitle:       job.title,
        jobDescription: job.description,
        requirements:   job.requirements,
        applicantProfile: app.applicantId,
      });

      const result = await AIResult.findOneAndUpdate(
        { applicationId: app._id },
        {
          jobId:       job._id,
          applicantId: app.applicantId._id,
          score:       aiData.score,
          verdict:     aiData.verdict,
          reasons:     aiData.reasons,
          gaps:        aiData.gaps,
          screenedAt:  new Date(),
        },
        { upsert: true, new: true }
      );

      results.push(result);
    }

    res.json({ screened: results.length, results });
  } catch (err) {
    next(err);
  }
};

// POST /api/applications/:id/summarise
const summariseApplicant = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('applicantId', 'firstName lastName skills education experience')
      .populate('jobId', 'title requirements');

    if (!application) return res.status(404).json({ message: 'Application not found.' });

    const resumeText = application.resumeText || await extractText(application.resumeUrl, application.fileType);

    const summary = await generateSummary({
      resumeText,
      applicantProfile: application.applicantId,
      jobTitle: application.jobId?.title,
    });

    await AIResult.findOneAndUpdate(
      { applicationId: application._id },
      { summary },
      { upsert: false }
    );

    res.json({ summary });
  } catch (err) {
    next(err);
  }
};

const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await Application.findById(id)
      .populate('applicantId', 'firstName lastName email phone skills avatarUrl education experience')
      .populate('jobId', 'title company requirements');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const aiResult = await AIResult.findOne({ applicationId: id });

    // Flatten the response so the frontend finds the data easily
    res.json({ 
      ...application.toJSON(),
      aiResult: aiResult || null 
    });
  } catch (error) {
    console.error('Error fetching application:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const viewResume = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application || !application.resumeUrl) {
      return res.status(404).json({ message: 'Resume not found.' });
    }

    // CLEAN THE URL: This ensures Cloudinary doesn't force a download
    let viewUrl = application.resumeUrl
      .replace('fl_attachment/', '') 
      .replace('/raw/upload/', '/image/upload/'); 

    // PDFs open naturally in browsers
    if (application.fileType === 'pdf') {
      return res.redirect(viewUrl);
    }

    // Word docs redirect to Google Viewer
    // encodeURIComponent is crucial so Google understands the link
    const googleViewerUrl = `https://docs.google.com/gview?url=${encodeURIComponent(viewUrl)}&embedded=true`;
    
    return res.redirect(googleViewerUrl);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  applyToJob,
  getApplicantsForJob,
  getMyApplications,
  updateStatus,
  screenAllApplicants,
  summariseApplicant,
  getApplicationById,
  viewResume,
};