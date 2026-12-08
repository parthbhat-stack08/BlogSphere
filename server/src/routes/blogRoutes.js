
import express from 'express';
import {
  getBlogs,
  getBlogBySlug,
  getFeaturedBlogs,
  getRecentBlogs,
  getBlogById,
  getRelatedBlogs,
  incrementBlogViews,
  createBlog,
  updateBlog,
  deleteBlog,
  publishBlog,
  unpublishBlog,
  getMyBlogs,
  getMyDrafts,
  getMyStats,
} from '../controllers/blogController.js';
import { protect, optionalProtect } from '../middleware/authMiddleware.js';
import { getComments, createComment } from '../controllers/commentController.js';
import { addLike, removeLike, getLikeStatus } from '../controllers/likeController.js';

const router = express.Router();

router.get('/featured', getFeaturedBlogs);
router.get('/recent', getRecentBlogs);
router.get('/slug/:slug', getBlogBySlug);
router.get('/my/all', protect, getMyBlogs);
router.get('/my/drafts', protect, getMyDrafts);
router.get('/my/stats', protect, getMyStats);
router.get('/:id/comments', getComments);
router.post('/:id/comments', protect, createComment);
router.post('/:id/like', protect, addLike);
router.delete('/:id/like', protect, removeLike);
router.get('/:id/like-status', protect, getLikeStatus);
router.post('/', protect, createBlog);
router.put('/:id', protect, updateBlog);
router.delete('/:id', protect, deleteBlog);
router.patch('/:id/publish', protect, publishBlog);
router.patch('/:id/unpublish', protect, unpublishBlog);
router.get('/:id/related', getRelatedBlogs);
router.post('/:id/view', incrementBlogViews);
router.get('/', getBlogs);
router.get('/:id', optionalProtect, getBlogById);

export default router;
