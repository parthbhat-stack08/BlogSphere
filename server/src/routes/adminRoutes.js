import express from 'express';
import {
  forceDeleteBlog,
  getAdminBlogs,
  getAdminInquiries,
  getAdminStats,
  getAdminUsers,
  toggleBlogFeature,
  updateInquiryStatus,
  updateUserRole,
  updateUserStatus,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getAdminUsers);
router.patch('/users/:id/role', updateUserRole);
router.patch('/users/:id/status', updateUserStatus);
router.get('/blogs', getAdminBlogs);
router.patch('/blogs/:id/feature', toggleBlogFeature);
router.delete('/blogs/:id', forceDeleteBlog);
router.get('/inquiries', getAdminInquiries);
router.patch('/inquiries/:id/status', updateInquiryStatus);

export default router;
