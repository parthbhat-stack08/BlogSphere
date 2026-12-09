
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import categoryRoutes from './routes/categoryRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import inquiryRoutes from './routes/inquiryRoutes.js';
import tagRoutes from './routes/tagRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import bookmarkRoutes from './routes/bookmarkRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const configuredClientUrl = process.env.CLIENT_URL?.trim();
if (!configuredClientUrl && process.env.NODE_ENV === 'production') {
  throw new Error('CLIENT_URL must be set to the frontend origin in production');
}

const corsOriginValue = configuredClientUrl || 'http://localhost:5173';
let corsOrigin;
try {
  const parsedOrigin = new URL(corsOriginValue);
  if (!['http:', 'https:'].includes(parsedOrigin.protocol)
    || parsedOrigin.username
    || parsedOrigin.password
    || parsedOrigin.pathname !== '/'
    || parsedOrigin.search
    || parsedOrigin.hash) {
    throw new Error('CLIENT_URL must contain only an http(s) origin');
  }
  corsOrigin = parsedOrigin.origin;
} catch (error) {
  throw new Error(`Invalid CLIENT_URL: ${error.message}`);
}

const app = express();

// Connect MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: corsOrigin,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Health Check
app.get('/health', (req, res) => {
  const readyState = mongoose.connection.readyState;
  const databaseStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.status(200).json({
    success: true,
    message: 'BlogSphere API is running successfully',
    data: {
      status: 'OK',
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      database: {
        state: databaseStates[readyState] || 'unknown',
        readyState,
      },
    },
  });
});

// API Routes
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/blogs', blogRoutes);
app.use('/api/v1/inquiries', inquiryRoutes);
app.use('/api/v1/tags', tagRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/comments', commentRoutes);
app.use('/api/v1/bookmarks', bookmarkRoutes);
app.use('/api/v1/admin', adminRoutes);

// 404 and Error Handling
app.use(notFound);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`BlogSphere Server running on port ${PORT}`);
});
