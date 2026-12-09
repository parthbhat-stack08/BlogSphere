import mongoose from 'mongoose';
import Blog from '../models/Blog.js';
import Bookmark from '../models/Bookmark.js';
import { acquirePublishedBlogRelationWrite, releaseBlogRelationWrite } from '../utils/blogRelationWrite.js';

const validId = (id) => mongoose.isValidObjectId(id);

const getBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate({ path: 'blog', match: { status: 'published' }, populate: [{ path: 'category', select: 'name slug' }, { path: 'author', select: 'name avatar' }] })
      .sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, message: 'Bookmarks fetched successfully', data: bookmarks.filter((item) => item.blog) });
  } catch (error) { return next(error); }
};

const addBookmark = async (req, res, next) => {
  try {
    if (!validId(req.params.blogId)) return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    const blog = await acquirePublishedBlogRelationWrite(req.params.blogId);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    let operationError;
    let response;
    try {
      if (await Bookmark.exists({ blog: blog._id, user: req.user._id })) {
        response = { status: 400, body: { success: false, message: 'Blog is already bookmarked' } };
      } else {
        const bookmark = await Bookmark.create({ blog: blog._id, user: req.user._id });
        response = { status: 201, body: { success: true, message: 'Blog bookmarked successfully', data: bookmark } };
      }
    } catch (error) {
      if (error.code === 11000) {
        response = { status: 400, body: { success: false, message: 'Blog is already bookmarked' } };
      } else {
        operationError = error;
        throw error;
      }
    } finally {
      await releaseBlogRelationWrite(blog._id, operationError);
    }
    return res.status(response.status).json(response.body);
  } catch (error) { return next(error); }
};

const removeBookmark = async (req, res, next) => {
  try {
    if (!validId(req.params.blogId)) return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    const bookmark = await Bookmark.findOneAndDelete({ blog: req.params.blogId, user: req.user._id });
    if (!bookmark) return res.status(404).json({ success: false, message: 'Bookmark not found' });
    return res.status(200).json({ success: true, message: 'Bookmark removed successfully', data: { _id: bookmark._id } });
  } catch (error) { return next(error); }
};

export { getBookmarks, addBookmark, removeBookmark };
