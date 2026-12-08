
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock3, CalendarDays, ArrowLeft, User } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import LikeButton from '../components/blog/LikeButton';
import BookmarkButton from '../components/blog/BookmarkButton';
import CommentSection from '../components/blog/CommentSection';

function BlogDetail() {
  const { slug } = useParams();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get(`/blogs/slug/${slug}`);
        const blogData = response.data.data;

        if (isMounted) {
          setBlog(blogData);
        }

        // Record a view without blocking the article display.
        api.post(`/blogs/${blogData._id}/view`).catch((err) => {
          console.error('Unable to record blog view:', err.message);
        });
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Unable to load this article.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchBlog();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <section className="container section">
        <LoadingSpinner message="Loading article..." />
      </section>
    );
  }

  if (error || !blog) {
    return (
      <section className="container section">
        <h1 className="section-title">Article not found</h1>
        <div style={{ marginTop: 15 }}>
          <ErrorMessage message={error || 'The article does not exist.'} />
        </div>
        <Link to="/blogs" className="btn btn-primary" style={{ marginTop: 24 }}>
          Browse stories
        </Link>
      </section>
    );
  }

  const publishedDate = blog.publishedAt
    ? new Date(blog.publishedAt).toLocaleDateString('en-US', {
        month: 'long',
        day: '2-digit',
        year: 'numeric',
      })
    : 'Recently published';

  const wordCount = blog.content?.trim().split(/\s+/).length || 0;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <article className="container section" style={{ maxWidth: 900 }}>
      <Link to="/blogs" className="view-all">
        <ArrowLeft size={17} /> Back to stories
      </Link>

      <div style={{ marginTop: 35 }}>
        <span className="hero-label">
          {blog.category?.name || 'Uncategorized'}
        </span>

        <h1
          className="section-title"
          style={{ marginTop: 15, fontSize: 'clamp(30px, 5vw, 48px)' }}
        >
          {blog.title}
        </h1>

        <p className="text-muted" style={{ marginTop: 15, fontSize: 17 }}>
          {blog.excerpt}
        </p>

        <div
          style={{
            display: 'flex',
            gap: 22,
            flexWrap: 'wrap',
            marginTop: 25,
            color: 'var(--color-muted)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <User size={16} />
            {blog.author?.name || 'BlogSphere Team'}
          </span>

          <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <CalendarDays size={16} />
            {publishedDate}
          </span>

          <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <Clock3 size={16} />
            {readTime} min read
          </span>
        </div>
      </div>

      {blog.coverImage && (
        <img
          src={blog.coverImage}
          alt={blog.title}
          style={{
            width: '100%',
            height: 'clamp(220px, 45vw, 460px)',
            objectFit: 'cover',
            borderRadius: 'var(--radius-lg)',
            marginTop: 35,
          }}
        />
      )}

      <div
        style={{
          maxWidth: 720,
          margin: '40px auto 0',
          lineHeight: 1.9,
          fontSize: 17,
        }}
      >
        <p style={{ marginBottom: 22, whiteSpace: 'pre-line' }}>
          {blog.content}
        </p>
      </div>

      <div style={{ maxWidth: 720, margin: '28px auto 0', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <LikeButton blogId={blog._id} initialCount={blog.likesCount || 0} />
        <BookmarkButton blogId={blog._id} />
      </div>
      <CommentSection blogId={blog._id} />
    </article>
  );
}

export default BlogDetail;
