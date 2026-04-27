const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title:        { type: String, required: true, trim: true },
  description:  { type: String, required: true },
  requirements: [{ type: String }],   // Array of requirement strings — used by AI screening
  location:     { type: String, default: 'Remote' },
  salaryRange: {
    min: Number,
    max: Number,
    currency: { type: String, default: 'USD' },
  },
  status:    { type: String, enum: ['open', 'closed'], default: 'open' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

// Index for fast lookups by status and creator
jobSchema.index({ status: 1 });
jobSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Job', jobSchema);
