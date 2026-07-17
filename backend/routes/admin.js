const express = require('express');
const bcrypt = require('bcryptjs');
const { Users, Tasks, Submissions, Notifications } = require('../db/db');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
router.get('/stats', protect, admin, async (req, res) => {
  try {
    const totalUsers = await Users.countDocuments({ role: 'user' });
    const activeUsers = await Users.countDocuments({ role: 'user', status: 'active' });
    const totalTasks = await Tasks.countDocuments({});
    
    const pendingSubmissions = await Submissions.countDocuments({ status: 'pending' });
    const approvedSubmissions = await Submissions.countDocuments({ status: 'approved' });
    const rejectedSubmissions = await Submissions.countDocuments({ status: 'rejected' });

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        totalTasks,
        pendingTasks: pendingSubmissions,
        approvedTasks: approvedSubmissions,
        rejectedTasks: rejectedSubmissions
      }
    });
  } catch (err) {
    console.error('Fetch admin stats error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching admin stats' });
  }
});

// @desc    View all users (with search and filtering)
// @route   GET /api/admin/users
// @access  Private/Admin
router.get('/users', protect, admin, async (req, res) => {
  const { search } = req.query;

  try {
    let users = await Users.find({ role: 'user' }, { sort: { createdAt: -1 } });

    if (search) {
      const q = search.toLowerCase();
      users = users.filter(u => 
        (u.name && u.name.toLowerCase().includes(q)) || 
        (u.email && u.email.toLowerCase().includes(q))
      );
    }

    res.status(200).json({ success: true, users });
  } catch (err) {
    console.error('Fetch users error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching users' });
  }
});

// @desc    Suspend or activate a user
// @route   PUT /api/admin/users/:id/status
// @access  Private/Admin
router.put('/users/:id/status', protect, admin, async (req, res) => {
  const { status } = req.body;

  if (!status || !['active', 'suspended'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }

  try {
    const user = await Users.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await Users.findByIdAndUpdate(req.params.id, { status });

    await Notifications.create({
      userId: user._id,
      message: `Your account status has been changed to: ${status}.`,
      type: status === 'active' ? 'success' : 'danger',
      read: false
    });

    res.status(200).json({ success: true, message: `User status changed to ${status}` });
  } catch (err) {
    console.error('Update user status error:', err);
    res.status(500).json({ success: false, message: 'Server error updating user status' });
  }
});

// @desc    Reset user password
// @route   PUT /api/admin/users/:id/reset-password
// @access  Private/Admin
router.put('/users/:id/reset-password', protect, admin, async (req, res) => {
  const { password } = req.body;

  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
  }

  try {
    const user = await Users.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await Users.findByIdAndUpdate(req.params.id, { password: hashedPassword });

    await Notifications.create({
      userId: user._id,
      message: 'Your password was reset by an administrator.',
      type: 'warning',
      read: false
    });

    res.status(200).json({ success: true, message: 'User password reset successfully' });
  } catch (err) {
    console.error('Reset user password error:', err);
    res.status(500).json({ success: false, message: 'Server error resetting user password' });
  }
});

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
router.delete('/users/:id', protect, admin, async (req, res) => {
  try {
    const user = await Users.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await Users.findByIdAndDelete(req.params.id);
    // Delete all submissions of this user
    await Submissions.deleteMany({ userId: req.params.id });
    // Delete all notifications of this user
    await Notifications.deleteMany({ userId: req.params.id });

    res.status(200).json({ success: true, message: 'User and all related records deleted' });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ success: false, message: 'Server error deleting user' });
  }
});

// @desc    Get all submissions (for review)
// @route   GET /api/admin/submissions
// @access  Private/Admin
router.get('/submissions', protect, admin, async (req, res) => {
  try {
    const submissions = await Submissions.find({}, { sort: { submittedAt: -1 } });
    res.status(200).json({ success: true, submissions });
  } catch (err) {
    console.error('Fetch all submissions error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching submissions' });
  }
});

// @desc    Review a submission (Approve / Reject)
// @route   PUT /api/admin/submissions/:id/review
// @access  Private/Admin
router.put('/submissions/:id/review', protect, admin, async (req, res) => {
  const { status, feedback } = req.body;

  if (!status || !['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid review status' });
  }

  try {
    const submission = await Submissions.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    if (submission.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Submission has already been reviewed' });
    }

    // Update submission
    const updatedSubmission = await Submissions.findByIdAndUpdate(
      req.params.id,
      {
        status,
        feedback: feedback || '',
        reviewedAt: new Date()
      },
      { new: true }
    );

    const user = await Users.findById(submission.userId);
    if (user) {
      if (status === 'approved') {
        // Increment completed count and rewards
        await Users.findByIdAndUpdate(user._id, {
          $inc: {
            rewards: submission.rewardPoints,
            tasksCompleted: 1
          }
        });

        // Notify user of approval
        await Notifications.create({
          userId: user._id,
          message: `Congratulations! Your proof for "${submission.taskTitle}" has been approved. +${submission.rewardPoints} points!`,
          type: 'success',
          read: false
        });
      } else {
        // Notify user of rejection
        await Notifications.create({
          userId: user._id,
          message: `Your proof for "${submission.taskTitle}" was rejected. Feedback: "${feedback || 'Please follow task instructions.'}"`,
          type: 'danger',
          read: false
        });
      }
    }

    res.status(200).json({
      success: true,
      message: `Submission has been ${status}`,
      submission: updatedSubmission
    });
  } catch (err) {
    console.error('Review submission error:', err);
    res.status(500).json({ success: false, message: 'Server error reviewing submission' });
  }
});

module.exports = router;
