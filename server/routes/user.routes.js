const express = require('express');
const router  = express.Router();
const { getUser, updateUser, changePassword } = require('../controllers/user.controller');
const { protect }      = require('../middleware/auth.middleware');
const { uploadAvatar } = require('../config/cloudinary');

// GET /api/users/:id  — any authenticated user can view a profile
router.get('/:id', protect, getUser);

// PATCH /api/users/:id  — update own profile (with optional avatar upload)
router.patch('/:id', protect, uploadAvatar.single('avatar'), updateUser);

// PATCH /api/users/:id/password  — change own password
router.patch('/:id/password', protect, changePassword);

module.exports = router;
