const User = require('../models/User.model');

// GET /api/users/:id  — public profile (no password)
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/users/:id — update own profile
const updateUser = async (req, res, next) => {
  try {
    // 1. Security Check: Only the owner can edit
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: 'You can only edit your own profile.' });
    }

    const allowed = ['firstName', 'lastName', 'phone', 'age', 'gender',
                     'education', 'experience', 'skills', 'company'];
    const updates = {};

    allowed.forEach(field => {
      let value = req.body[field];

      if (value !== undefined) {
        // Fix for "Cast to embedded failed":
        // If the value is a string like "[]" or empty "", we turn it into a real []
        if (typeof value === 'string' && (value.startsWith('[') || value === "")) {
          try {
            value = value === "" ? [] : JSON.parse(value);
          } catch (e) {
            value = []; 
          }
        }

        // Final safety check for array-based fields
        if ((field === 'experience' || field === 'education') && !Array.isArray(value)) {
          updates[field] = [];
        } else {
          updates[field] = value;
        }
      }
    });

    // 2. Handle Avatar upload if present
    if (req.file?.path) updates.avatarUrl = req.file.path;

    // 3. Database Update
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) return res.status(404).json({ message: 'User not found.' });

    res.json({ user });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/users/:id/password  — change password
const changePassword = async (req, res, next) => {
  try {
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: 'Forbidden.' });
    }

    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.params.id);

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getUser, updateUser, changePassword };
