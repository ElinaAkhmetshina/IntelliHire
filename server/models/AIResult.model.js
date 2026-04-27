const mongoose = require('mongoose');

const aiResultSchema = new mongoose.Schema({
  applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true, unique: true },
  jobId:         { type: mongoose.Schema.Types.ObjectId, ref: 'Job',         required: true },
  applicantId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User',        required: true },

  // Screening result
  score:    { type: Number, min: 0, max: 100, required: true }, // 0–100 fit score
  verdict:  { type: String, enum: ['strong_fit', 'partial_fit', 'not_fit'], required: true },
  reasons:  [String],  // Bullet points explaining the score
  gaps:     [String],  // Missing skills / requirements

  // Quick summary (generated on-demand by HR)
  summary:  String,    // 3-part narrative: strengths, gaps, impression

  screenedAt: { type: Date, default: Date.now },
}, { timestamps: true });

aiResultSchema.index({ jobId: 1, score: -1 }); // Fast ranked lookup per job

module.exports = mongoose.model('AIResult', aiResultSchema);
