
import express from 'express';
import {
  getBlogs,
  getBlogBySlug,
  getFeaturedBlogs,
  getRecentBlogs,
  getBlogById,
  getRelatedBlogs,
  incrementBlogViews,
} from '../controllers/blogController.js';

const router = express.Router();

router.get('/featured', getFeaturedBlogs);
router.get('/recent', getRecentBlogs);
router.get('/slug/:slug', getBlogBySlug);
router.get('/:id/related', getRelatedBlogs);
router.post('/:id/view', incrementBlogViews);
router.get('/', getBlogs);
router.get('/:id', getBlogById);

export default router;
