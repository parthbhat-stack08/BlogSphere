import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Blog title is required'], trim: true, minlength: 5, maxlength: 150 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, required: true, trim: true, maxlength: 250 },
    content: { type: String, required: true },
    coverImage: { type: String, default: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    // Preserve Milestone 4 seed rows until ownership is assigned in Milestone 6.
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    viewsCount: { type: Number, default: 0 },
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    // Internal coordination fields used to safely remove related M7 records.
    isDeleting: { type: Boolean, default: false, select: false },
    deletionLockToken: { type: String, default: null, select: false },
    activeRelationWrites: { type: Number, default: 0, select: false },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

blogSchema.pre('validate', function setSlugFromTitle() {
  if (!this.slug && this.title) {
    this.slug = this.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
});

const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
