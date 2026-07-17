const express = require('express');
const { Notifications } = require('../db/db');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const notifications = await Notifications.find({ userId: req.user._id }, { sort: { createdAt: -1 } });
    res.status(200).json({ success: true, notifications });
  } catch (err) {
    console.error('Fetch notifications error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching notifications' });
  }
});

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read
// @access  Private
router.put('/read', protect, async (req, res) => {
  try {
    await Notifications.updateMany({ userId: req.user._id, read: false }, { read: true });
    res.status(200).json({ success: true, message: 'Notifications marked as read' });
  } catch (err) {
    console.error('Mark read notifications error:', err);
    res.status(500).json({ success: false, message: 'Server error updating notifications' });
  }
});

module.exports = router;
