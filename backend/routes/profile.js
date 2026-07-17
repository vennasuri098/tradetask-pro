const express = require('express');
const bcrypt = require('bcryptjs');
const { Users } = require('../db/db');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Update user profile details
// @route   PUT /api/profile
// @access  Private
router.put('/', protect, async (req, res) => {
  const { name, mobile, profilePicture } = req.body;

  if (!name) {
    return res.status(400).json({ success: false, message: 'Name is required' });
  }

  try {
    const updatedUser = await Users.findByIdAndUpdate(
      req.user._id,
      { name, mobile: mobile || '', profilePicture: profilePicture || '' },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        mobile: updatedUser.mobile,
        profilePicture: updatedUser.profilePicture,
        rewards: updatedUser.rewards,
        totalAssigned: updatedUser.totalAssigned,
        tasksCompleted: updatedUser.tasksCompleted,
        status: updatedUser.status,
        createdAt: updatedUser.createdAt
      }
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
});

// @desc    Change password
// @route   PUT /api/profile/change-password
// @access  Private
router.put('/change-password', protect, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Current password and new password are required' });
  }

  try {
    // Find user directly to get password hash
    const user = await Users.findById(req.user._id);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Incorrect current password' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await Users.findByIdAndUpdate(user._id, { password: hashedPassword });

    res.status(200).json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: 'Server error changing password' });
  }
});

module.exports = router;
