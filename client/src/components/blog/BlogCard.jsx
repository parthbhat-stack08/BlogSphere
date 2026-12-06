
import { ArrowUpRight, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';

function BlogCard({ blog }) {
  const publishedDate = blog.publishedAt
    ? new Date(blog.publishedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      })
    : '';

  const readTime = Math.max(
    1,
    Math.ceil((blog.content?.trim().split(/\s+/).length || 0) / 200)
  );

  const blogLink = `/blogs/${blog.slug}`;

  return (
    <article className="blog-card">
      <Link to={blogLink} className="blog-image">
        <img
          src={
            blog.coverImage ||
            'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900'
          }
          alt={blog.title}
        />
        <span className="category-tag">
          {blog.category?.name || 'Uncategorized'}
        </span>
      </Link>

      <div className="blog-content">
        <div className="blog-meta">
          <span>{publishedDate}</span>
          <span className="read-time">
            <Clock3 size={14} />
            {readTime} min read
          </span>
        </div>

        <h3>
          <Link to={blogLink}>{blog.title}</Link>
        </h3>

        <p>{blog.excerpt}</p>

        <div className="blog-footer">
          <span className="author">
            {blog.author?.name || 'BlogSphere Team'}
          </span>

          <Link
            to={blogLink}
            className="read-more"
            aria-label="Read article"
          >
            <ArrowUpRight size={19} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default BlogCard;
