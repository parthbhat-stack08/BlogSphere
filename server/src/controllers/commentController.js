import mongoose from 'mongoose';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import { acquirePublishedBlogRelationWrite, releaseBlogRelationWrite } from '../utils/blogRelationWrite.js';

const validId = (id) => mongoose.isValidObjectId(id);
const commentView = (query) => query.populate('author', 'name avatar');

const getComments = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    const blog = await Blog.findOne({ _id: req.params.id, status: 'published' }).select('_id');
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    const comments = await commentView(Comment.find({ blog: blog._id })).sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, message: 'Comments fetched successfully', data: comments });
  } catch (error) { return next(error); }
};

const createComment = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    if (!content || content.length > 1000) return res.status(400).json({ success: false, message: 'Comment must be between 1 and 1000 characters' });
    const blog = await acquirePublishedBlogRelationWrite(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    let operationError;
    let response;
    try {
      const comment = await Comment.create({ blog: blog._id, author: req.user._id, content });
      await Blog.updateOne({ _id: blog._id }, { $inc: { commentsCount: 1 } });
      const populated = await commentView(Comment.findById(comment._id)).lean();
      response = { status: 201, body: { success: true, message: 'Comment created successfully', data: populated } };
    } catch (error) {
      operationError = error;
      throw error;
    } finally {
      await releaseBlogRelationWrite(blog._id, operationError);
    }
    return res.status(response.status).json(response.body);
  } catch (error) { return next(error); }
};

const updateComment = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid comment ID' });
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    if (!content || content.length > 1000) return res.status(400).json({ success: false, message: 'Comment must be between 1 and 1000 characters' });
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });
    if (comment.author.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'You can only edit your own comments' });
    comment.content = content;
    await comment.save();
    const populated = await commentView(Comment.findById(comment._id)).lean();
    return res.status(200).json({ success: true, message: 'Comment updated successfully', data: populated });
  } catch (error) { return next(error); }
};

const deleteComment = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid comment ID' });
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });
    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You cannot delete this comment' });
    }
    await comment.deleteOne();
    await Blog.updateOne({ _id: comment.blog, commentsCount: { $gt: 0 } }, { $inc: { commentsCount: -1 } });
    return res.status(200).json({ success: true, message: 'Comment deleted successfully', data: { _id: comment._id } });
  } catch (error) { return next(error); }
};

export { getComments, createComment, updateComment, deleteComment };
