const express = require('express');
const { Tasks, Users, Submissions, Notifications } = require('../db/db');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all tasks (Users see open tasks with their submission status, Admins see all)
// @route   GET /api/tasks
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const isUserAdmin = req.user.role === 'admin';
    let filter = {};

    if (!isUserAdmin) {
      filter = { status: 'open' };
    }

    const tasks = await Tasks.find(filter, { sort: { postedDate: -1 } });

    // For users, append their submission status to each task
    if (!isUserAdmin) {
      const userSubmissions = await Submissions.find({ userId: req.user._id });
      const submissionMap = {};
      userSubmissions.forEach(sub => {
        submissionMap[sub.taskId] = {
          status: sub.status,
          submittedAt: sub.submittedAt,
          feedback: sub.feedback,
          proofLink: sub.proofLink,
          proofFile: sub.proofFile
        };
      });

      const tasksWithStatus = tasks.map(task => {
        const plainTask = JSON.parse(JSON.stringify(task));
        plainTask.userSubmission = submissionMap[task._id] || null;
        return plainTask;
      });

      return res.status(200).json({ success: true, tasks: tasksWithStatus });
    }

    res.status(200).json({ success: true, tasks });
  } catch (err) {
    console.error('Fetch tasks error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching tasks' });
  }
});

// @desc    Get single task details
// @route   GET /api/tasks/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const task = await Tasks.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Admins see all, users only see open tasks
    if (req.user.role !== 'admin' && task.status !== 'open') {
      return res.status(403).json({ success: false, message: 'Task is not active' });
    }

    const plainTask = JSON.parse(JSON.stringify(task));

    // Append user submission status
    if (req.user.role !== 'admin') {
      const submission = await Submissions.findOne({ taskId: task._id, userId: req.user._id });
      plainTask.userSubmission = submission || null;
    }

    res.status(200).json({ success: true, task: plainTask });
  } catch (err) {
    console.error('Fetch task error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching task' });
  }
});

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
  const { title, description, category, difficulty, rewardPoints, dueDate, estTime, steps, links } = req.body;

  if (!title || !description || !category || !rewardPoints || !dueDate) {
    return res.status(400).json({ success: false, message: 'Required fields are missing' });
  }

  try {
    const newTask = await Tasks.create({
      title,
      description,
      category,
      difficulty: difficulty || 'easy',
      rewardPoints: Number(rewardPoints),
      dueDate: new Date(dueDate),
      estTime: estTime || '',
      steps: steps || [],
      links: links || {},
      status: 'open'
    });

    // Increment totalAssigned tasks for all active users
    await Users.updateMany({ role: 'user', status: 'active' }, { $inc: { totalAssigned: 1 } });

    // Create notifications for all active users
    const activeUsers = await Users.find({ role: 'user', status: 'active' });
    for (let user of activeUsers) {
      await Notifications.create({
        userId: user._id,
        message: `New Trading Task Assigned: "${title}". Earn ${rewardPoints} points!`,
        type: 'info',
        read: false
      });
    }

    res.status(201).json({ success: true, message: 'Task created and assigned successfully', task: newTask });
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ success: false, message: 'Server error creating task' });
  }
});

// @desc    Edit task details
// @route   PUT /api/tasks/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
  const { title, description, category, difficulty, rewardPoints, dueDate, estTime, steps, links, status } = req.body;

  try {
    const task = await Tasks.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const updatedTask = await Tasks.findByIdAndUpdate(
      req.params.id,
      {
        title: title || task.title,
        description: description || task.description,
        category: category || task.category,
        difficulty: difficulty || task.difficulty,
        rewardPoints: rewardPoints !== undefined ? Number(rewardPoints) : task.rewardPoints,
        dueDate: dueDate ? new Date(dueDate) : task.dueDate,
        estTime: estTime !== undefined ? estTime : task.estTime,
        steps: steps || task.steps,
        links: links || task.links,
        status: status || task.status
      },
      { new: true }
    );

    res.status(200).json({ success: true, message: 'Task updated successfully', task: updatedTask });
  } catch (err) {
    console.error('Edit task error:', err);
    res.status(500).json({ success: false, message: 'Server error updating task' });
  }
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const task = await Tasks.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    await Tasks.findByIdAndDelete(req.params.id);

    // Clean up all submissions related to this task
    await Submissions.deleteMany({ taskId: req.params.id });

    // Decrement totalAssigned for users (only for active users who did not complete it)
    // We can also just recalculate dynamically, but decrementing keeps it simple:
    await Users.updateMany(
      { role: 'user', status: 'active', totalAssigned: { $gt: 0 } },
      { $inc: { totalAssigned: -1 } }
    );

    res.status(200).json({ success: true, message: 'Task deleted successfully' });
  } catch (err) {
    console.error('Delete task error:', err);
    res.status(500).json({ success: false, message: 'Server error deleting task' });
  }
});

module.exports = router;
