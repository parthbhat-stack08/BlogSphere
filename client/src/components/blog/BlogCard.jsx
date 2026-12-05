
import { ArrowUpRight, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';

function BlogCard({ blog }) {
  return (
    <article className="blog-card">
      <Link to={`/blogs/${blog.id}`} className="blog-image">
        <img src={blog.image} alt={blog.title} />
        <span className="category-tag">{blog.category}</span>
      </Link>

      <div className="blog-content">
        <div className="blog-meta">
          <span>{blog.date}</span>
          <span className="read-time">
            <Clock3 size={14} />
            {blog.readTime}
          </span>
        </div>

        <h3>
          <Link to={`/blogs/${blog.id}`}>{blog.title}</Link>
        </h3>

        <p>{blog.excerpt}</p>

        <div className="blog-footer">
          <span className="author">{blog.author}</span>
          <Link
            to={`/blogs/${blog.id}`}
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
