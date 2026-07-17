const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Submissions, Tasks, Users, Notifications } = require('../db/db');
const { protect } = require('../middleware/auth');

const router = express.Router();

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File upload limits and filter
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|pdf/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, or PDF files are allowed!'));
    }
  }
});

// @desc    Submit task proof (File upload and/or proof link)
// @route   POST /api/submissions/:taskId
// @access  Private
router.post('/:taskId', protect, (req, res) => {
  upload.single('proofFile')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }

    const { taskId } = req.params;
    const { proofLink } = req.body;

    try {
      const task = await Tasks.findById(taskId);
      if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      if (task.status !== 'open') {
        return res.status(400).json({ success: false, message: 'This task is closed and cannot accept submissions' });
      }

      // Check if user already submitted
      const existingSubmission = await Submissions.findOne({ taskId, userId: req.user._id });
      if (existingSubmission) {
        if (existingSubmission.status === 'approved') {
          return res.status(400).json({ success: false, message: 'Task has already been completed and approved' });
        }
        if (existingSubmission.status === 'pending') {
          return res.status(400).json({ success: false, message: 'You have a pending submission for this task' });
        }
        // If rejected, let them resubmit (we'll delete or update the old one)
      }

      const proofFile = req.file ? `/uploads/${req.file.filename}` : '';

      if (!proofFile && !proofLink) {
        return res.status(400).json({ success: false, message: 'Please provide either a proof file or a proof link' });
      }

      let submission;

      if (existingSubmission && existingSubmission.status === 'rejected') {
        // Update the rejected submission to pending
        submission = await Submissions.findByIdAndUpdate(
          existingSubmission._id,
          {
            proofFile,
            proofLink: proofLink || '',
            status: 'pending',
            submittedAt: new Date(),
            feedback: '',
            rewardPoints: task.rewardPoints
          },
          { new: true }
        );
      } else {
        // Create new submission
        submission = await Submissions.create({
          taskId: task._id,
          taskTitle: task.title,
          userId: req.user._id,
          userName: req.user.name,
          userEmail: req.user.email,
          proofFile,
          proofLink: proofLink || '',
          status: 'pending',
          rewardPoints: task.rewardPoints
        });
      }

      res.status(201).json({
        success: true,
        message: 'Task proof submitted successfully. Waiting for admin review.',
        submission
      });
    } catch (dbErr) {
      console.error('Submission error:', dbErr);
      res.status(500).json({ success: false, message: 'Server error during submission' });
    }
  });
});

// @desc    Get logged in user's submissions
// @route   GET /api/submissions/my
// @access  Private
router.get('/my', protect, async (req, res) => {
  try {
    const submissions = await Submissions.find({ userId: req.user._id }, { sort: { submittedAt: -1 } });
    res.status(200).json({ success: true, submissions });
  } catch (err) {
    console.error('Fetch my submissions error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching submissions' });
  }
});

module.exports = router;
