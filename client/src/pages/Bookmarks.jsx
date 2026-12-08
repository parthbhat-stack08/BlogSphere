import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import BlogCard from '../components/blog/BlogCard';
import ErrorMessage from '../components/common/ErrorMessage';
import LoadingSpinner from '../components/common/LoadingSpinner';

function Bookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState('');

  const loadBookmarks = useCallback(async () => {
    setError('');
    try { const { data } = await api.get('/bookmarks'); setBookmarks(data.data || []); }
    catch (err) { setError(err.response?.data?.message || 'Unable to load your bookmarks.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadBookmarks(); }, [loadBookmarks]);

  const remove = async (blogId) => {
    setRemovingId(blogId); setError('');
    try { await api.delete(`/bookmarks/${blogId}`); setBookmarks((items) => items.filter((item) => item.blog?._id !== blogId)); }
    catch (err) { setError(err.response?.data?.message || 'Unable to remove bookmark.'); }
    finally { setRemovingId(''); }
  };

  if (loading) return <section className="container section"><LoadingSpinner message="Loading bookmarks…" /></section>;
  return <section className="container section">
    <span className="hero-label">YOUR READING LIST</span>
    <h1 className="section-title">Bookmarks</h1>
    <p className="text-muted" style={{ marginTop: 10 }}>Stories you saved for later.</p>
    {error && <div style={{ marginTop: 18 }}><ErrorMessage message={error} /></div>}
    {bookmarks.length === 0 ? <div style={emptyStyle}>
      <h2>No bookmarks yet</h2>
      <p className="text-muted" style={{ marginTop: 8 }}>Save a story and it will appear here.</p>
      <Link to="/blogs" className="btn btn-primary" style={{ marginTop: 18 }}>Explore stories</Link>
    </div> : <div style={gridStyle}>
      {bookmarks.map((item) => item.blog && <div key={item._id}>
        <BlogCard blog={item.blog} />
        <button type="button" className="btn" disabled={removingId === item.blog._id} onClick={() => remove(item.blog._id)} style={removeStyle}>
          {removingId === item.blog._id ? 'Removing…' : 'Remove bookmark'}
        </button>
      </div>)}
    </div>}
  </section>;
}

const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24, marginTop: 30 };
const emptyStyle = { marginTop: 28, padding: 40, textAlign: 'center', background: 'white', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' };
const removeStyle = { marginTop: 10, color: 'var(--color-primary)', background: 'white', border: '1px solid var(--color-border)' };
export default Bookmarks;
