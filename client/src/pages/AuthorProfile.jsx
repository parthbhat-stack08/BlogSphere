import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CalendarDays, User } from 'lucide-react';
import BlogCard from '../components/blog/BlogCard';
import ErrorMessage from '../components/common/ErrorMessage';
import LoadingSpinner from '../components/common/LoadingSpinner';
import api from '../services/api';

function AuthorProfile() {
  const { id } = useParams();
  const [author, setAuthor] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([api.get(`/users/${id}`), api.get(`/users/${id}/blogs`)])
      .then(([profileResponse, blogsResponse]) => {
        if (!active) return;
        setAuthor(profileResponse.data.data);
        setBlogs(blogsResponse.data.data || []);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Unable to load this author.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <section className="container section"><LoadingSpinner message="Loading author..." /></section>;
  if (error || !author) {
    return (
      <section className="container section">
        <h1 className="section-title">Author not found</h1>
        <ErrorMessage message={error || 'This author could not be found.'} />
        <Link to="/blogs" className="btn btn-primary" style={{ marginTop: 20 }}>Browse stories</Link>
      </section>
    );
  }

  const joined = author.createdAt
    ? new Date(author.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'Recently joined';

  return (
    <section className="container section">
      <Link to="/blogs" className="view-all"><ArrowLeft size={17} /> Back to stories</Link>
      <div style={profileStyle}>
        {author.avatar ? (
          <img src={author.avatar} alt={author.name} style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover' }} />
        ) : (
          <div style={avatarFallback}>{author.name?.slice(0, 1).toUpperCase()}</div>
        )}
        <div style={{ flex: 1, minWidth: 220 }}>
          <span className="hero-label">BLOGSPHERE AUTHOR</span>
          <h1 className="section-title" style={{ marginTop: 8 }}>{author.name}</h1>
          {author.bio && <p style={{ marginTop: 12, lineHeight: 1.7 }}>{author.bio}</p>}
          <div className="text-muted" style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 15 }}>
            <span><User size={15} /> Writer</span>
            <span><CalendarDays size={15} /> Joined {joined}</span>
            <span><BookOpen size={15} /> {author.blogCount ?? blogs.length} stories</span>
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 14 }}>
            {Object.entries(author.socialLinks || {}).filter(([, url]) => url).map(([network, url]) => (
              <a key={network} href={url} target="_blank" rel="noreferrer" className="view-all">{network}</a>
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 55 }}>
        <span className="hero-label">AUTHOR CONTRIBUTIONS</span>
        <h2 className="section-title" style={{ marginTop: 8 }}>Stories by {author.name.split(' ')[0]}</h2>
        {blogs.length ? (
          <div className="blog-grid" style={{ marginTop: 25 }}>
            {blogs.map((blog) => <BlogCard key={blog._id} blog={blog} />)}
          </div>
        ) : (
          <p className="text-muted" style={{ marginTop: 20 }}>This author has not published any stories yet.</p>
        )}
      </div>
    </section>
  );
}

const profileStyle = { display: 'flex', alignItems: 'center', gap: 25, flexWrap: 'wrap', marginTop: 35, padding: 30, background: 'white', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' };
const avatarFallback = { width: 100, height: 100, borderRadius: '50%', background: '#e8efff', color: 'var(--color-primary)', display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 700 };

export default AuthorProfile;
