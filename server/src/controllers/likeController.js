import mongoose from 'mongoose';
import Blog from '../models/Blog.js';
import Like from '../models/Like.js';
import { acquirePublishedBlogRelationWrite, releaseBlogRelationWrite } from '../utils/blogRelationWrite.js';

const validId = (id) => mongoose.isValidObjectId(id);
const blogMutationLocks = new Map();

const withBlogMutationLock = async (blogId, action) => {
  const previous = blogMutationLocks.get(blogId) || Promise.resolve();
  let release;
  const current = new Promise((resolve) => { release = resolve; });
  blogMutationLocks.set(blogId, current);
  await previous;
  try { return await action(); }
  finally {
    release();
    if (blogMutationLocks.get(blogId) === current) blogMutationLocks.delete(blogId);
  }
};

const addLike = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    return await withBlogMutationLock(req.params.id, async () => {
      const blog = await acquirePublishedBlogRelationWrite(req.params.id);
      if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
      let operationError;
      let response;
      try {
        if (await Like.exists({ blog: blog._id, user: req.user._id })) {
          response = { status: 400, body: { success: false, message: 'You have already liked this blog' } };
        } else {
          try { await Like.create({ blog: blog._id, user: req.user._id }); }
          catch (error) {
            if (error.code === 11000) {
              response = { status: 400, body: { success: false, message: 'You have already liked this blog' } };
            } else {
              throw error;
            }
          }
          if (!response) {
            const updated = await Blog.findByIdAndUpdate(blog._id, { $inc: { likesCount: 1 } }, { new: true }).select('_id likesCount');
            if (!updated) {
              await Like.deleteOne({ blog: blog._id, user: req.user._id });
              response = { status: 404, body: { success: false, message: 'Blog not found' } };
            } else {
              response = {
                status: 201,
                body: { success: true, message: 'Blog liked successfully', data: { liked: true, likesCount: updated.likesCount } },
              };
            }
          }
        }
      } catch (error) {
        operationError = error;
        throw error;
      } finally {
        await releaseBlogRelationWrite(blog._id, operationError);
      }
      return res.status(response.status).json(response.body);
    });
  } catch (error) { return next(error); }
};

const removeLike = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    return await withBlogMutationLock(req.params.id, async () => {
      const like = await Like.findOneAndDelete({ blog: req.params.id, user: req.user._id });
      if (!like) return res.status(404).json({ success: false, message: 'Like not found' });
      await Blog.updateOne({ _id: req.params.id, likesCount: { $gt: 0 } }, { $inc: { likesCount: -1 } });
      const blog = await Blog.findById(req.params.id).select('likesCount');
      return res.status(200).json({ success: true, message: 'Like removed successfully', data: { liked: false, likesCount: blog?.likesCount ?? 0 } });
    });
  } catch (error) { return next(error); }
};

const getLikeStatus = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid blog ID' });
    const blog = await Blog.findOne({ _id: req.params.id, status: 'published' }).select('_id');
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    const liked = Boolean(await Like.exists({ blog: blog._id, user: req.user._id }));
    return res.status(200).json({ success: true, message: 'Like status fetched successfully', data: { liked } });
  } catch (error) { return next(error); }
};

export { addLike, removeLike, getLikeStatus };
