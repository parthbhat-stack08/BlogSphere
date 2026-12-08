import mongoose from 'mongoose';
import Blog from '../models/Blog.js';
import Category from '../models/Category.js';

const publishedBlogs = { status: 'published' };
const populateCategory = (query) => query
  .populate('category', 'name slug')
  .populate('author', 'name avatar');

const validBlogId = (id) => mongoose.Types.ObjectId.isValid(id);
const slugFromTitle = (title) => title.toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
const validImageUrl = (value) => {
  if (value === '') return true;
  try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; }
};
const canManageBlog = (blog, user) => user.role === 'admin'
  || (blog.author && blog.author.toString() === user._id.toString());
const findManageableBlog = async (id, user, res) => {
  if (!validBlogId(id)) {
    res.status(400).json({ success: false, message: 'Invalid blog ID' });
    return null;
  }
  const blog = await Blog.findById(id);
  if (!blog) {
    res.status(404).json({ success: false, message: 'Blog not found' });
    return null;
  }
  if (!canManageBlog(blog, user)) {
    res.status(403).json({ success: false, message: 'You do not own this blog' });
    return null;
  }
  return blog;
};

const validateBlogFields = async (body, { creating = false } = {}) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'A blog object is required';
  }
  if (creating || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length < 5 || body.title.trim().length > 150) {
      return 'Title must be between 5 and 150 characters';
    }
  }
  if (creating || body.excerpt !== undefined) {
    if (typeof body.excerpt !== 'string' || !body.excerpt.trim() || body.excerpt.trim().length > 250) {
      return 'Excerpt is required and must be 250 characters or fewer';
    }
  }
  if (creating || body.content !== undefined) {
    if (typeof body.content !== 'string' || !body.content.trim()) return 'Content is required';
  }
  if (creating || body.category !== undefined) {
    if (typeof body.category !== 'string' || !validBlogId(body.category)) return 'A valid category ID is required';
    if (!await Category.exists({ _id: body.category })) return 'Category not found';
  }
  if (body.status !== undefined && !['draft', 'published'].includes(body.status)) {
    return 'Status must be draft or published';
  }
  if (body.tags !== undefined && (!Array.isArray(body.tags) || body.tags.some((tag) => typeof tag !== 'string'))) {
    return 'Tags must be an array of strings';
  }
  if (body.coverImage !== undefined && (typeof body.coverImage !== 'string' || !validImageUrl(body.coverImage.trim()))) {
    return 'Cover image must be a valid HTTP or HTTPS URL';
  }
  return null;
};

const sendBlogError = (error, next, res) => {
  if (error?.code === 11000) {
    return res.status(400).json({ success: false, message: 'A blog with this slug already exists' });
  }
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ success: false, message: error.message });
  }
  return next(error);
};

const getBlogs = async (req, res, next) => {
  try {
    const parsePositiveInteger = (value, fallback, name) => {
      if (value === undefined) return { value: fallback };
      const parsed = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
      if (!Number.isSafeInteger(parsed) || parsed < 1) {
        return { error: `${name} must be a positive integer` };
      }
      return { value: parsed };
    };
    const parsedPage = parsePositiveInteger(req.query.page, 1, 'page');
    const parsedLimit = parsePositiveInteger(req.query.limit, 10, 'limit');
    if (parsedPage.error || parsedLimit.error) {
      return res.status(400).json({ success: false, message: parsedPage.error || parsedLimit.error });
    }

    const sort = req.query.sort === undefined ? 'newest' : req.query.sort;
    const sortOptions = {
      newest: { publishedAt: -1, _id: -1 },
      oldest: { publishedAt: 1, _id: 1 },
      mostViewed: { viewsCount: -1, publishedAt: -1, _id: -1 },
      mostLiked: { likesCount: -1, publishedAt: -1, _id: -1 },
    };
    if (typeof sort !== 'string' || !sortOptions[sort]) {
      return res.status(400).json({ success: false, message: 'sort must be newest, oldest, mostViewed, or mostLiked' });
    }

    const page = parsedPage.value;
    const limit = Math.min(parsedLimit.value, 50);
    const skip = (page - 1) * limit;
    if (!Number.isSafeInteger(skip)) {
      return res.status(400).json({ success: false, message: 'page is too large' });
    }
    const filter = { ...publishedBlogs };
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const escapedSearch = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchPattern = new RegExp(escapedSearch, 'i');
      filter.$or = [
        { title: searchPattern },
        { excerpt: searchPattern },
        { tags: searchPattern },
      ];
    }
    if (typeof req.query.category === 'string' && req.query.category.trim()) {
      const category = await Category.findOne({ slug: req.query.category.trim() }).select('_id');
      if (!category) {
        return res.status(200).json({
          success: true,
          message: 'Blogs fetched successfully',
          data: [],
          meta: { total: 0, page, limit, totalPages: 0 },
        });
      }
      filter.category = category._id;
    }
    if (typeof req.query.tag === 'string' && req.query.tag.trim()) {
      filter.tags = req.query.tag.trim();
    }

    const total = await Blog.countDocuments(filter);
    const blogs = await populateCategory(Blog.find(filter))
      .sort(sortOptions[sort])
      .skip(skip)
      .limit(limit)
      .lean();
    return res.status(200).json({
      success: true,
      message: 'Blogs fetched successfully',
      data: blogs,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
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
    const blogFilter = req.user?.role === 'admin'
      ? { _id: id }
      : { _id: id, ...publishedBlogs };
    const blog = await populateCategory(Blog.findOne(blogFilter)).lean();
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
    const tags = await Blog.distinct('tags', publishedBlogs);
    res.status(200).json({ success: true, message: 'Tags fetched successfully', data: tags.sort((a, b) => a.localeCompare(b)) });
  } catch (error) { next(error); }
};

const createBlog = async (req, res, next) => {
  try {
    const validationError = await validateBlogFields(req.body, { creating: true });
    if (validationError) return res.status(400).json({ success: false, message: validationError });

    const blog = await Blog.create({
      title: req.body.title.trim(),
      excerpt: req.body.excerpt.trim(),
      content: req.body.content.trim(),
      coverImage: req.body.coverImage?.trim(),
      category: req.body.category,
      tags: req.body.tags?.map((tag) => tag.trim()).filter(Boolean) || [],
      status: req.body.status || 'draft',
      author: req.user._id,
      ...(req.body.status === 'published' ? { publishedAt: new Date() } : {}),
    });
    const populated = await populateCategory(Blog.findById(blog._id)).lean();
    res.status(201).json({ success: true, message: 'Blog created successfully', data: populated });
  } catch (error) { sendBlogError(error, next, res); }
};

const getMyBlogs = async (req, res, next) => {
  try {
    const blogs = await populateCategory(Blog.find({ author: req.user._id }))
      .sort({ updatedAt: -1 })
      .lean();
    res.status(200).json({ success: true, message: 'Your blogs fetched successfully', data: blogs });
  } catch (error) { next(error); }
};

const getMyDrafts = async (req, res, next) => {
  try {
    const blogs = await populateCategory(Blog.find({ author: req.user._id, status: 'draft' }))
      .sort({ updatedAt: -1 })
      .lean();
    res.status(200).json({ success: true, message: 'Your drafts fetched successfully', data: blogs });
  } catch (error) { next(error); }
};

const getMyStats = async (req, res, next) => {
  try {
    const [stats] = await Blog.aggregate([
      { $match: { author: req.user._id } },
      {
        $group: {
          _id: null,
          totalBlogs: { $sum: 1 },
          drafts: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } },
          totalViews: { $sum: { $ifNull: ['$viewsCount', 0] } },
          totalLikes: { $sum: { $ifNull: ['$likesCount', 0] } },
        },
      },
      { $project: { _id: 0, totalBlogs: 1, drafts: 1, totalViews: 1, totalLikes: 1 } },
    ]);
    res.status(200).json({
      success: true,
      message: 'Your blog statistics fetched successfully',
      data: stats || { totalBlogs: 0, drafts: 0, totalViews: 0, totalLikes: 0 },
    });
  } catch (error) { next(error); }
};

const updateBlog = async (req, res, next) => {
  try {
    const blog = await findManageableBlog(req.params.id, req.user, res);
    if (!blog) return;
    const validationError = await validateBlogFields(req.body);
    if (validationError) return res.status(400).json({ success: false, message: validationError });
    if (req.body.status !== undefined) {
      return res.status(400).json({ success: false, message: 'Use the publish or unpublish endpoint to change blog status' });
    }

    const allowedFields = ['title', 'excerpt', 'content', 'coverImage', 'category', 'tags'];
    for (const field of allowedFields) {
      if (req.body[field] === undefined) continue;
      if (field === 'title' || field === 'excerpt' || field === 'content' || field === 'coverImage') {
        blog[field] = req.body[field].trim();
      } else if (field === 'tags') {
        blog.tags = req.body.tags.map((tag) => tag.trim()).filter(Boolean);
      } else {
        blog[field] = req.body[field];
      }
    }
    if (req.body.title !== undefined) blog.slug = slugFromTitle(blog.title);
    await blog.save();
    const populated = await populateCategory(Blog.findById(blog._id)).lean();
    res.status(200).json({ success: true, message: 'Blog updated successfully', data: populated });
  } catch (error) { sendBlogError(error, next, res); }
};

const changeBlogStatus = (status) => async (req, res, next) => {
  try {
    const blog = await findManageableBlog(req.params.id, req.user, res);
    if (!blog) return;
    const expectedStatus = status === 'published' ? 'draft' : 'published';
    if (blog.status !== expectedStatus) {
      return res.status(400).json({ success: false, message: `Only ${expectedStatus} blogs can be ${status === 'published' ? 'published' : 'unpublished'}` });
    }
    blog.status = status;
    if (status === 'published') blog.publishedAt = new Date();
    await blog.save();
    const populated = await populateCategory(Blog.findById(blog._id)).lean();
    res.status(200).json({ success: true, message: `Blog ${status === 'published' ? 'published' : 'unpublished'} successfully`, data: populated });
  } catch (error) { sendBlogError(error, next, res); }
};

const cleanupBlogRelations = async (blogId) => {
  const db = mongoose.connection.db;
  const relatedCollections = [
    ['Comment', 'comments'],
    ['Like', 'likes'],
    ['Bookmark', 'bookmarks'],
  ];
  for (const [modelName, collectionName] of relatedCollections) {
    const model = mongoose.models[modelName];
    if (model) {
      await model.deleteMany({ blog: blogId });
      continue;
    }
    const exists = await db.listCollections({ name: collectionName }, { nameOnly: true }).hasNext();
    if (exists) await db.collection(collectionName).deleteMany({ blog: blogId });
  }
};

const deleteBlog = async (req, res, next) => {
  try {
    const blog = await findManageableBlog(req.params.id, req.user, res);
    if (!blog) return;
    await cleanupBlogRelations(blog._id);
    await blog.deleteOne();
    res.status(200).json({ success: true, message: 'Blog and related data deleted successfully', data: { _id: blog._id } });
  } catch (error) { next(error); }
};

const publishBlog = changeBlogStatus('published');
const unpublishBlog = changeBlogStatus('draft');

export {
  getBlogs, getBlogBySlug, getBlogById, getFeaturedBlogs, getRecentBlogs,
  getRelatedBlogs, incrementBlogViews, getTags, createBlog, updateBlog,
  deleteBlog, publishBlog, unpublishBlog, getMyBlogs, getMyDrafts, getMyStats,
};
