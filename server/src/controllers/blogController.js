import mongoose from 'mongoose';
import Blog from '../models/Blog.js';

const publishedBlogs = { status: 'published' };
const populateCategory = (query) => query.populate('category', 'name slug');

const getBlogs = async (req, res, next) => {
  try {
    const blogs = await populateCategory(Blog.find(publishedBlogs)).sort({ publishedAt: -1 }).lean();
    res.status(200).json({ success: true, message: 'Blogs fetched successfully', data: blogs });
  } catch (error) { next(error); }
};

const getFeaturedBlogs = async (req, res, next) => {
  try {
    const blogs = await populateCategory(Blog.find({ ...publishedBlogs, isFeatured: true })).sort({ publishedAt: -1 }).lean();
    res.status(200).json({ success: true, message: 'Featured blogs fetched successfully', data: blogs });
  } catch (error) { next(error); }
};

const getRecentBlogs = async (req, res, next) => {
  try {
    const blogs = await populateCategory(Blog.find(publishedBlogs)).sort({ publishedAt: -1, createdAt: -1 }).limit(6).lean();
    res.status(200).json({ success: true, message: 'Recent blogs fetched successfully', data: blogs });
  } catch (error) { next(error); }
};

const getBlogBySlug = async (req, res, next) => {
  try {
    const blog = await populateCategory(Blog.findOne({ slug: req.params.slug, ...publishedBlogs })).lean();
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.status(200).json({ success: true, message: 'Blog fetched successfully', data: blog });
  } catch (error) { next(error); }
};

const getBlogById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    const blog = await populateCategory(Blog.findOne({ _id: id, ...publishedBlogs })).lean();
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.status(200).json({ success: true, message: 'Blog fetched successfully', data: blog });
  } catch (error) { next(error); }
};

const incrementBlogViews = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    const blog = await Blog.findOneAndUpdate(
      { _id: id, ...publishedBlogs },
      { $inc: { viewsCount: 1 } },
      { new: true }
    ).select('title slug viewsCount');
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.status(200).json({ success: true, message: 'Blog view recorded successfully', data: blog });
  } catch (error) { next(error); }
};

const getRelatedBlogs = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    const currentBlog = await Blog.findOne({ _id: id, ...publishedBlogs }).select('category');
    if (!currentBlog) return res.status(404).json({ success: false, message: 'Blog not found' });
    const blogs = await populateCategory(Blog.find({ _id: { $ne: id }, category: currentBlog.category, ...publishedBlogs })).sort({ publishedAt: -1 }).limit(4).lean();
    res.status(200).json({ success: true, message: 'Related blogs fetched successfully', data: blogs });
  } catch (error) { next(error); }
};

const getTags = async (req, res, next) => {
  try {
    const tags = await Blog.distinct('tags');
    res.status(200).json({ success: true, message: 'Tags fetched successfully', data: tags.sort((a, b) => a.localeCompare(b)) });
  } catch (error) { next(error); }
};

export { getBlogs, getBlogBySlug, getBlogById, getFeaturedBlogs, getRecentBlogs, getRelatedBlogs, incrementBlogViews, getTags };
