const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  jobId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Job',  required: true },
  applicantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  resumeUrl:   { type: String, required: true },
  publicId:    { type: String }, 
  fileType:    { type: String, enum: ['pdf', 'docx', 'doc', 'image'], required: true },

  // Added this to store the text version for easy HR viewing
  resumeText:  { type: String }, 

  status: {
    type: String,
    enum: ['pending', 'reviewed', 'shortlisted', 'rejected'],
    default: 'pending',
  },

  coverLetter: String,
}, { timestamps: true });

applicationSchema.index({ jobId: 1, applicantId: 1 }, { unique: true });
applicationSchema.index({ jobId: 1 });

module.exports = mongoose.model('Application', applicationSchema);