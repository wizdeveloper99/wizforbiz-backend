const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// @route   GET api/admin/dashboard
// @desc    Get admin dashboard
// @access  Private
router.get('/dashboard', auth, (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Admin Dashboard',
    adminId: req.admin.id
  });
});

// @route   GET api/admin/profile
// @desc    Get admin profile
// @access  Private
router.get('/profile', auth, (req, res) => {
  res.json({
    success: true,
    message: 'Admin Profile',
    adminId: req.admin.id,
    // Add more admin details here
  });
});

module.exports = router;
