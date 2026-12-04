import { ArrowUpRight, Clock3 } from 'lucide-react';

function BlogCard({ blog }) {
  return (
    <article className="blog-card">
      <a href={`/blogs/${blog.id}`} className="blog-image">
        <img src={blog.image} alt={blog.title} />
        <span className="category-tag">{blog.category}</span>
      </a>

      <div className="blog-content">
        <div className="blog-meta">
          <span>{blog.date}</span>

          <span className="read-time">
            <Clock3 size={14} />
            {blog.readTime}
          </span>
        </div>

        <h3>
          <a href={`/blogs/${blog.id}`}>{blog.title}</a>
        </h3>

        <p>{blog.excerpt}</p>

        <div className="blog-footer">
          <span className="author">{blog.author}</span>

          <a
            href={`/blogs/${blog.id}`}
            className="read-more"
            aria-label="Read article"
          >
            <ArrowUpRight size={19} />
          </a>
        </div>
      </div>
    </article>
  );
}

export default BlogCard;