import Blog from '../models/Blog.js';

// Atomically reserve a relationship write on the blog document. Deletion sets
// its active flag and owned token on the same document, blocking new writes.
const acquirePublishedBlogRelationWrite = async (blogId) => Blog.findOneAndUpdate(
  {
    _id: blogId,
    status: 'published',
    isDeleting: { $ne: true },
    deletionLockToken: null,
  },
  { $inc: { activeRelationWrites: 1 } },
  { new: true }
).select('_id');

const releaseBlogRelationWrite = async (blogId, operationError) => {
  try {
    const result = await Blog.updateOne(
      { _id: blogId, activeRelationWrites: { $gt: 0 } },
      { $inc: { activeRelationWrites: -1 } }
    );
    if (result.matchedCount !== 1) {
      throw new Error('Blog relation-write reservation could not be released');
    }
  } catch (cleanupError) {
    console.error(`Failed to release blog relation-write reservation for ${blogId}`, cleanupError);
    if (!operationError) throw cleanupError;
  }
};

export { acquirePublishedBlogRelationWrite, releaseBlogRelationWrite };
