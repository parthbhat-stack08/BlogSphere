import mongoose from 'mongoose';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  bio: user.bio,
  socialLinks: user.socialLinks,
  isSuspended: user.isSuspended,
  createdAt: user.createdAt,
});

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 50) {
      return res.status(400).json({ success: false, message: 'Name must be between 2 and 50 characters' });
    }
    if (typeof email !== 'string' || !emailPattern.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'A valid email is required' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const user = await User.create({ name: name.trim(), email: normalizedEmail, password });
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: { user: publicUser(user), token: generateToken(user._id) },
    });
  } catch (error) {
    if (error?.code === 11000) return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    if (error instanceof mongoose.Error.ValidationError) return res.status(400).json({ success: false, message: error.message });
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (user.isSuspended) return res.status(403).json({ success: false, message: 'This account has been suspended' });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { user: publicUser(user), token: generateToken(user._id) },
    });
  } catch (error) { next(error); }
};

const getMe = (req, res) => res.status(200).json({
  success: true,
  message: 'Current user fetched successfully',
  data: publicUser(req.user),
});

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
      return res.status(400).json({ success: false, message: 'Current and new passwords are required' });
    }
    if (newPassword.length < 6) return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });

    const user = await User.findById(req.user._id).select('+password');
    if (!user || !(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    res.status(200).json({ success: true, message: 'Password changed successfully', data: publicUser(user) });
  } catch (error) { next(error); }
};

export { register, login, getMe, changePassword };
