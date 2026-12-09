import Blog from '../models/Blog.js';

// Atomically reserve a relationship write on the blog document. Deletion sets
// isDeleting on the same document, so new reservations cannot pass afterward.
const acquirePublishedBlogRelationWrite = async (blogId) => Blog.findOneAndUpdate(
  { _id: blogId, status: 'published', isDeleting: { $ne: true } },
  { $inc: { activeRelationWrites: 1 } },
  { new: true }
).select('_id');

const releaseBlogRelationWrite = async (blogId) => {
  await Blog.updateOne(
    { _id: blogId, activeRelationWrites: { $gt: 0 } },
    { $inc: { activeRelationWrites: -1 } }
  );
};

export { acquirePublishedBlogRelationWrite, releaseBlogRelationWrite };
