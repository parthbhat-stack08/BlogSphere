import mongoose from 'mongoose';
import User from '../models/User.js';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import ContactMessage from '../models/ContactMessage.js';
import deleteBlogWithRelations from '../utils/deleteBlogWithRelations.js';

const validId = (id) => mongoose.isValidObjectId(id);
const isCurrentAdmin = (req) => new mongoose.Types.ObjectId(req.params.id).equals(req.user._id);
const safeUserFields = 'name email role isSuspended avatar bio socialLinks createdAt';

const getAdminStats = async (req, res, next) => {
  try {
    const [users, blogs, drafts, comments, newInquiries] = await Promise.all([
      User.countDocuments(),
      Blog.countDocuments(),
      Blog.countDocuments({ status: 'draft' }),
      Comment.countDocuments(),
      ContactMessage.countDocuments({ status: 'new' }),
    ]);
    return res.status(200).json({
      success: true,
      message: 'Admin statistics fetched successfully',
      data: { users, blogs, drafts, comments, newInquiries },
    });
  } catch (error) { return next(error); }
};

const getAdminUsers = async (req, res, next) => {
  try {
    const users = await User.find().select(safeUserFields).sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, message: 'Users fetched successfully', data: users });
  } catch (error) { return next(error); }
};

const updateUserRole = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid user ID' });
    if (!['user', 'admin'].includes(req.body?.role)) {
      return res.status(400).json({ success: false, message: 'Role must be user or admin' });
    }
    if (isCurrentAdmin(req) && req.body.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You cannot remove your own admin role' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { role: req.body.role } },
      { new: true, runValidators: true }
    ).select(safeUserFields);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.status(200).json({ success: true, message: 'User role updated successfully', data: user });
  } catch (error) { return next(error); }
};

const updateUserStatus = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid user ID' });
    if (typeof req.body?.isSuspended !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isSuspended must be a boolean' });
    }
    if (isCurrentAdmin(req) && req.body.isSuspended) {
      return res.status(403).json({ success: false, message: 'You cannot suspend your own account' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { isSuspended: req.body.isSuspended } },
      { new: true, runValidators: true }
    ).select(safeUserFields);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.status(200).json({
      success: true,
      message: req.body.isSuspended ? 'User suspended successfully' : 'User activated successfully',
      data: user,
    });
  } catch (error) { return next(error); }
};

const getAdminBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find()
      .populate('category', 'name slug')
      .populate('author', 'name avatar email')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, message: 'All blogs fetched successfully', data: blogs });
  } catch (error) { return next(error); }
};

const toggleBlogFeature = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    blog.isFeatured = !blog.isFeatured;
    await blog.save();
    return res.status(200).json({
      success: true,
      message: blog.isFeatured ? 'Blog featured successfully' : 'Blog unfeatured successfully',
      data: { _id: blog._id, isFeatured: blog.isFeatured },
    });
  } catch (error) { return next(error); }
};

const forceDeleteBlog = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    const result = await deleteBlogWithRelations(req.params.id);
    if (result.status !== 200) {
      return res.status(result.status).json({ success: false, message: result.message });
    }
    return res.status(200).json({ success: true, message: 'Blog and related data deleted successfully', data: { _id: result.blogId } });
  } catch (error) { return next(error); }
};

const getAdminInquiries = async (req, res, next) => {
  try {
    const inquiries = await ContactMessage.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, message: 'Inquiries fetched successfully', data: inquiries });
  } catch (error) { return next(error); }
};

const updateInquiryStatus = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid inquiry ID' });
    const { status } = req.body || {};
    if (!['read', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be read or resolved' });
    }
    const inquiry = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    );
    if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found' });
    return res.status(200).json({ success: true, message: 'Inquiry status updated successfully', data: inquiry });
  } catch (error) { return next(error); }
};

export {
  getAdminStats,
  getAdminUsers,
  updateUserRole,
  updateUserStatus,
  getAdminBlogs,
  toggleBlogFeature,
  forceDeleteBlog,
  getAdminInquiries,
  updateInquiryStatus,
};
