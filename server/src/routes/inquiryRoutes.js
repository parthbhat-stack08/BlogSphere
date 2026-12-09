import express from 'express';
import { createInquiry } from '../controllers/inquiryController.js';
import { inquiryLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/', inquiryLimiter, createInquiry);

export default router;
