import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import Like from '../models/Like.js';
import Bookmark from '../models/Bookmark.js';

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const releaseDeletionLock = async (blogId, lockToken, reason) => {
  try {
    const result = await Blog.updateOne(
      { _id: blogId, deletionLockToken: lockToken },
      { $set: { isDeleting: false, deletionLockToken: null } }
    );
    if (result.matchedCount !== 1) {
      throw new Error('Deletion lock is no longer owned by this attempt');
    }
  } catch (cleanupError) {
    console.error(`Failed to release blog deletion lock after ${reason} for ${blogId}`, cleanupError);
  }
};

const deleteBlogWithRelations = async (blogId) => {
  const topology = await mongoose.connection.db.admin().command({ hello: 1 });
  if (!topology.setName && topology.msg !== 'isdbgrid') {
    return {
      status: 503,
      message: 'Blog deletion requires MongoDB replica-set or sharded-cluster transactions; no records were changed',
    };
  }

  // The unique token makes acquisition atomic and gives cleanup explicit
  // ownership. Relation writers test the same fields on this document.
  const lockToken = randomUUID();
  const lockAcquiredBlog = await Blog.findOneAndUpdate(
    {
      _id: blogId,
      isDeleting: { $ne: true },
      deletionLockToken: null,
    },
    { $set: { isDeleting: true, deletionLockToken: lockToken } },
    { new: true }
  ).select('_id +activeRelationWrites');
  if (!lockAcquiredBlog) {
    const blogExists = await Blog.exists({ _id: blogId });
    return blogExists
      ? { status: 409, message: 'Blog deletion is already in progress' }
      : { status: 404, message: 'Blog not found' };
  }

  let session;
  let deletionCommitted = false;
  let resetReason = 'an incomplete deletion attempt';
  let deletedBlogId;
  try {
    const waitUntil = Date.now() + 15000;
    let activeWrites = lockAcquiredBlog.activeRelationWrites || 0;
    while (activeWrites > 0 && Date.now() < waitUntil) {
      await wait(100);
      const current = await Blog.findById(lockAcquiredBlog._id).select('+activeRelationWrites');
      if (!current) return { status: 404, message: 'Blog not found' };
      activeWrites = current.activeRelationWrites || 0;
    }
    if (activeWrites > 0) {
      resetReason = 'the in-flight relation-write wait timed out';
      return {
        status: 503,
        message: 'Blog deletion is waiting for in-flight interactions; retry this request. No related records were deleted.',
      };
    }

    resetReason = 'MongoDB session creation failed';
    session = await mongoose.startSession();
    resetReason = 'a transaction or deletion operation failed';
    await session.withTransaction(async () => {
      const currentBlog = await Blog.findOne({ _id: lockAcquiredBlog._id, deletionLockToken: lockToken }).session(session);
      if (!currentBlog) return;

      await Comment.deleteMany({ blog: currentBlog._id }, { session });
      await Like.deleteMany({ blog: currentBlog._id }, { session });
      await Bookmark.deleteMany({ blog: currentBlog._id }, { session });

      const result = await Blog.deleteOne({ _id: currentBlog._id }, { session });
      if (result.deletedCount !== 1) {
        const error = new Error('Blog could not be deleted');
        error.statusCode = 409;
        throw error;
      }
      deletedBlogId = currentBlog._id;
    });
    deletionCommitted = Boolean(deletedBlogId);
  } catch (error) {
    const transactionsUnavailable = error?.code === 20
      || error?.codeName === 'IllegalOperation'
      || /transaction numbers are only allowed|does not support transactions|replica set/i.test(error?.message || '');
    if (transactionsUnavailable) {
      resetReason = 'the deployment did not support transactions';
      return {
        status: 503,
        message: 'Blog deletion requires MongoDB replica-set or sharded-cluster transactions; no records were changed',
      };
    }
    resetReason = 'a transaction or deletion operation failed';
    if (error.statusCode) return { status: error.statusCode, message: error.message };
    throw error;
  } finally {
    if (session) {
      try {
        await session.endSession();
      } catch (cleanupError) {
        console.error(`Failed to end MongoDB deletion session for ${lockAcquiredBlog._id}`, cleanupError);
      }
    }
    if (!deletionCommitted) await releaseDeletionLock(lockAcquiredBlog._id, lockToken, resetReason);
  }

  if (!deletedBlogId) return { status: 404, message: 'Blog not found' };
  return { status: 200, blogId: deletedBlogId };
};

export default deleteBlogWithRelations;
