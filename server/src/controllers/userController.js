import mongoose from 'mongoose';
import User from '../models/User.js';
import Blog from '../models/Blog.js';

const exposeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  bio: user.bio,
  socialLinks: user.socialLinks,
  createdAt: user.createdAt,
});

const validOptionalUrl = (value) => {
  if (value === '') return true;
  try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; }
};

const getProfile = (req, res) => res.status(200).json({
  success: true,
  message: 'Profile fetched successfully',
  data: exposeUser(req.user),
});

const updateProfile = async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: 'A profile update object is required' });
    }
    const { name, bio, avatar, socialLinks } = req.body;
    if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 50)) {
      return res.status(400).json({ success: false, message: 'Name must be between 2 and 50 characters' });
    }
    if (bio !== undefined && (typeof bio !== 'string' || bio.length > 250)) {
      return res.status(400).json({ success: false, message: 'Bio must be 250 characters or fewer' });
    }
    if (avatar !== undefined && (typeof avatar !== 'string' || !validOptionalUrl(avatar))) {
      return res.status(400).json({ success: false, message: 'Avatar must be a valid HTTP or HTTPS URL' });
    }
    if (socialLinks !== undefined && (!socialLinks || typeof socialLinks !== 'object' || Array.isArray(socialLinks))) {
      return res.status(400).json({ success: false, message: 'Social links must be an object' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (name !== undefined) user.name = name.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (avatar !== undefined) user.avatar = avatar.trim();

    if (socialLinks !== undefined) {
      const allowed = ['github', 'twitter', 'linkedin'];
      const nextLinks = { ...user.socialLinks };
      for (const key of allowed) {
        if (socialLinks[key] === undefined) continue;
        if (typeof socialLinks[key] !== 'string' || !validOptionalUrl(socialLinks[key].trim())) {
          return res.status(400).json({ success: false, message: `${key} must be a valid HTTP or HTTPS URL` });
        }
        nextLinks[key] = socialLinks[key].trim();
      }
      user.socialLinks = nextLinks;
    }

    await user.save();
    res.status(200).json({ success: true, message: 'Profile updated successfully', data: exposeUser(user) });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) return res.status(400).json({ success: false, message: error.message });
    next(error);
  }
};

const getAuthors = async (req, res, next) => {
  try {
    const authors = await User.find({ role: 'user', isSuspended: false })
      .select('name avatar bio socialLinks createdAt')
      .sort({ name: 1 })
      .lean();
    const ids = authors.map((author) => author._id);
    const counts = await Blog.aggregate([
      { $match: { author: { $in: ids }, status: 'published' } },
      { $group: { _id: '$author', blogCount: { $sum: 1 } } },
    ]);
    const countByAuthor = new Map(counts.map(({ _id, blogCount }) => [_id.toString(), blogCount]));
    res.status(200).json({
      success: true,
      message: 'Authors fetched successfully',
      data: authors.map((author) => ({ ...author, blogCount: countByAuthor.get(author._id.toString()) || 0 })),
    });
  } catch (error) { next(error); }
};

const getAuthorById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid author ID' });
    const author = await User.findOne({ _id: id, role: 'user', isSuspended: false })
      .select('name avatar bio socialLinks createdAt')
      .lean();
    if (!author) return res.status(404).json({ success: false, message: 'Author not found' });
    const blogCount = await Blog.countDocuments({ author: author._id, status: 'published' });
    res.status(200).json({ success: true, message: 'Author fetched successfully', data: { ...author, blogCount } });
  } catch (error) { next(error); }
};

const getAuthorBlogs = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid author ID' });
    const author = await User.findOne({ _id: id, role: 'user', isSuspended: false }).select('_id');
    if (!author) return res.status(404).json({ success: false, message: 'Author not found' });
    const blogs = await Blog.find({ author: author._id, status: 'published' })
      .populate('category', 'name slug')
      .sort({ publishedAt: -1 })
      .lean();
    res.status(200).json({ success: true, message: 'Author blogs fetched successfully', data: blogs });
  } catch (error) { next(error); }
};

export { getProfile, updateProfile, getAuthors, getAuthorById, getAuthorBlogs };
