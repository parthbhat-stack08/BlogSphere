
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

const router = express.Router();

router.get('/featured', getFeaturedBlogs);
router.get('/recent', getRecentBlogs);
router.get('/slug/:slug', getBlogBySlug);
router.get('/my/all', protect, getMyBlogs);
router.get('/my/drafts', protect, getMyDrafts);
router.get('/my/stats', protect, getMyStats);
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
