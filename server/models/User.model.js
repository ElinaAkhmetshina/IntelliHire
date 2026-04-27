const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const educationSchema = new mongoose.Schema({
  institution: String,
  degree:      String,
  field:       String,
  from:        Number,
  to:          Number,
}, { _id: false });

const experienceSchema = new mongoose.Schema({
  company:  String,
  title:    String,
  from:     Number,
  to:       Number,
  current:  { type: Boolean, default: false },
  desc:     String,
}, { _id: false });

const userSchema = new mongoose.Schema({
  // Registration fields (required)
  firstName: { type: String, required: true, trim: true },
  lastName:  { type: String, required: true, trim: true },
  email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:  { type: String, required: true, minlength: 6 },
  phone:     { type: String, required: true },
  role:      { type: String, enum: ['hr', 'applicant'], required: true },

  // Optional profile fields
  age:       Number,
  gender:    { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say'] },
  avatarUrl: String,
  education:  [educationSchema],
  experience: [experienceSchema],
  skills:    [String],

  // HR-specific (company they work for)
  company:   String,
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password helper
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Never expose password in JSON responses
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
