const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Users, Otps } = require('../db/db');
const { sendOTP } = require('../utils/mailer');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Helper to generate a 6-digit numeric OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretjwtkeyforlocaldevelopmenttradetaskpro123!', {
    expiresIn: '24h'
  });
};

// @desc    Register email and send OTP
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: 'Email address is required' });
  }

  // Simple email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, message: 'Invalid email address format' });
  }

  try {
    // Check if user already exists
    const userExists = await Users.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email is already registered' });
    }

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins expiry

    // Delete any old OTPs for this email and purpose
    await Otps.deleteMany({ email, purpose: 'register' });

    // Store new OTP
    await Otps.create({
      email,
      otp, // In production, you might hash this, but plain-text is fine for this platform + development
      expiresAt,
      verified: false,
      purpose: 'register'
    });

    // Send OTP email
    const mailResult = await sendOTP(email, otp, 'register');

    const response = {
      success: true,
      message: 'OTP sent to email. Please verify.'
    };

    // If local dev environment without SMTP, helpfully return the OTP in response
    if (mailResult.localOnly) {
      response.devOtp = otp;
      response.note = 'SMTP not configured, OTP printed to console/log';
    }

    res.status(200).json(response);
  } catch (err) {
    console.error('Registration OTP error:', err);
    res.status(500).json({ success: false, message: 'Server error during registration OTP' });
  }
});

// @desc    Verify OTP code
// @route   POST /api/auth/verify-otp
// @access  Public
router.post('/verify-otp', async (req, res) => {
  const { email, otp, purpose } = req.body;

  if (!email || !otp || !purpose) {
    return res.status(400).json({ success: false, message: 'Email, OTP, and purpose are required' });
  }

  try {
    const otpRecord = await Otps.findOne({ email, otp, purpose });

    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'Invalid OTP code' });
    }

    if (new Date() > new Date(otpRecord.expiresAt)) {
      await Otps.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ success: false, message: 'OTP code has expired' });
    }

    // Set verified flag to true
    await Otps.findByIdAndUpdate(otpRecord._id, { verified: true });

    res.status(200).json({ success: true, message: 'OTP verified successfully. Proceed to password step.' });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ success: false, message: 'Server error during OTP verification' });
  }
});

// @desc    Create password and complete registration
// @route   POST /api/auth/set-password
// @access  Public
router.post('/set-password', async (req, res) => {
  const { email, name, password, mobile } = req.body;

  if (!email || !name || !password) {
    return res.status(400).json({ success: false, message: 'Email, name, and password are required' });
  }

  try {
    // Double-check if user already exists
    const userExists = await Users.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email is already registered' });
    }

    // Ensure OTP was verified
    const verifiedOtp = await Otps.findOne({ email, verified: true, purpose: 'register' });
    if (!verifiedOtp) {
      return res.status(400).json({ success: false, message: 'Email is not verified via OTP' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create User (First registered user becomes Admin automatically to simplify local testing)
    const totalUsers = await Users.countDocuments({});
    const role = totalUsers === 0 ? 'admin' : 'user';

    const user = await Users.create({
      name,
      email,
      password: hashedPassword,
      role,
      mobile: mobile || '',
      profilePicture: '',
      rewards: 0,
      totalAssigned: 0,
      tasksCompleted: 0,
      status: 'active'
    });

    // Delete verified OTP
    await Otps.deleteMany({ email, purpose: 'register' });

    // Generate JWT
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        rewards: user.rewards,
        tasksCompleted: user.tasksCompleted,
        status: user.status
      }
    });
  } catch (err) {
    console.error('Set password error:', err);
    res.status(500).json({ success: false, message: 'Server error during account creation' });
  }
});

// @desc    Log in user
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password, rememberMe } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  try {
    const user = await Users.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Your account is suspended. Contact support.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    // Generate JWT
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        rewards: user.rewards,
        tasksCompleted: user.tasksCompleted,
        status: user.status
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// @desc    Request forgot password OTP
// @route   POST /api/auth/forgot-password
// @access  Public
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: 'Email address is required' });
  }

  try {
    const user = await Users.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: 'No account found with this email' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Account is suspended' });
    }

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins expiry

    // Delete old OTPs for password resets
    await Otps.deleteMany({ email, purpose: 'reset' });

    // Store new OTP
    await Otps.create({
      email,
      otp,
      expiresAt,
      verified: false,
      purpose: 'reset'
    });

    // Send OTP
    const mailResult = await sendOTP(email, otp, 'reset');

    const response = {
      success: true,
      message: 'OTP sent to email. Please verify.'
    };

    if (mailResult.localOnly) {
      response.devOtp = otp;
      response.note = 'SMTP not configured, OTP printed to console/log';
    }

    res.status(200).json(response);
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ success: false, message: 'Server error during password reset request' });
  }
});

// @desc    Reset password with verified OTP
// @route   POST /api/auth/reset-password
// @access  Public
router.post('/reset-password', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and new password are required' });
  }

  try {
    // Verify OTP record exists and is verified
    const verifiedOtp = await Otps.findOne({ email, verified: true, purpose: 'reset' });
    if (!verifiedOtp) {
      return res.status(400).json({ success: false, message: 'Email is not verified via OTP' });
    }

    const user = await Users.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: 'User not found' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Update password
    await Users.updateOne({ _id: user._id }, { password: hashedPassword });

    // Clean up OTP record
    await Otps.deleteMany({ email, purpose: 'reset' });

    res.status(200).json({ success: true, message: 'Password reset successfully. You can now login.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ success: false, message: 'Server error during password reset' });
  }
});

// @desc    Get current authenticated user info
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    // Refresh user stats
    const user = await Users.findById(req.user._id);
    
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        mobile: user.mobile,
        profilePicture: user.profilePicture,
        rewards: user.rewards,
        totalAssigned: user.totalAssigned,
        tasksCompleted: user.tasksCompleted,
        status: user.status,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    console.error('Auth/me details fetching error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching user details' });
  }
});

module.exports = router;
