import express from 'express';
import {
  getProfile,
  updateProfile,
  getAuthors,
  getAuthorById,
  getAuthorBlogs,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.get('/authors', getAuthors);
router.get('/:id/blogs', getAuthorBlogs);
router.get('/:id', getAuthorById);

export default router;
