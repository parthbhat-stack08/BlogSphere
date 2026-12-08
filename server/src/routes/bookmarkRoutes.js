import express from 'express';
import { addBookmark, getBookmarks, removeBookmark } from '../controllers/bookmarkController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();
router.get('/', protect, getBookmarks);
router.post('/:blogId', protect, addBookmark);
router.delete('/:blogId', protect, removeBookmark);

export default router;
