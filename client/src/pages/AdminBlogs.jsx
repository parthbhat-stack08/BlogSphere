import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ErrorMessage from '../components/common/ErrorMessage';
import LoadingSpinner from '../components/common/LoadingSpinner';

function AdminBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadBlogs = useCallback(async () => {
    setError('');
    try { const { data } = await api.get('/admin/blogs'); setBlogs(data.data || []); }
    catch (err) { setError(err.response?.data?.message || 'Unable to load blogs.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadBlogs(); }, [loadBlogs]);

  const visibleBlogs = useMemo(() => filter === 'all' ? blogs : blogs.filter((blog) => blog.status === filter), [blogs, filter]);

  const toggleFeatured = async (blog) => {
    setPendingId(blog._id); setError(''); setNotice('');
    try {
      const { data } = await api.patch(`/admin/blogs/${blog._id}/feature`);
      setBlogs((items) => items.map((item) => item._id === blog._id ? { ...item, isFeatured: data.data.isFeatured } : item));
      setNotice(data.message || 'Featured state updated.');
    } catch (err) { setError(err.response?.data?.message || 'Unable to update featured state.'); }
    finally { setPendingId(''); }
  };

  const deleteBlog = async (blog) => {
    if (!window.confirm(`Force-delete “${blog.title}”? This removes its comments, likes, and bookmarks.`)) return;
    setPendingId(blog._id); setError(''); setNotice('');
    try {
      const { data } = await api.delete(`/admin/blogs/${blog._id}`);
      setBlogs((items) => items.filter((item) => item._id !== blog._id));
      setNotice(data.message || 'Blog deleted.');
    } catch (err) { setError(err.response?.data?.message || 'Unable to delete blog.'); }
    finally { setPendingId(''); }
  };

  if (loading) return <LoadingSpinner message="Loading all blogs..." />;
  return (
    <section className="admin-page">
      <div className="admin-page-heading"><div><span className="hero-label">CONTENT</span><h1 className="section-title">Blogs</h1><p className="text-muted admin-lead">Manage every author’s published stories and drafts.</p></div>
        <label className="admin-filter-label">Status <select value={filter} onChange={(event) => setFilter(event.target.value)} className="admin-control"><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Drafts</option></select></label>
      </div>
      {error && <ErrorMessage message={error} />}{notice && <p className="admin-notice" role="status">{notice}</p>}
      {visibleBlogs.length === 0 ? <p className="admin-empty-note">{blogs.length ? 'No blogs match this status.' : 'There are no blogs yet.'}</p> : (
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Blog</th><th>Author</th><th>Category</th><th>Status</th><th>Featured</th><th>Created</th><th>Actions</th></tr></thead>
          <tbody>{visibleBlogs.map((blog) => <tr key={blog._id}>
            <td>{blog.slug && blog.status === 'published' ? <Link to={`/blogs/${blog.slug}`}>{blog.title}</Link> : blog.title}</td>
            <td>{blog.author?.name || 'Legacy author'}</td><td>{blog.category?.name || 'Uncategorized'}</td>
            <td><span className={`admin-status ${blog.status === 'published' ? 'is-active' : ''}`}>{blog.status}</span></td>
            <td>{blog.isFeatured ? 'Yes' : 'No'}</td>
            <td>{blog.createdAt ? new Date(blog.createdAt).toLocaleDateString() : '—'}</td>
            <td><div className="admin-actions"><button type="button" className="btn admin-secondary" disabled={pendingId === blog._id} onClick={() => toggleFeatured(blog)}>{blog.isFeatured ? 'Unfeature' : 'Feature'}</button><button type="button" className="btn admin-danger" disabled={pendingId === blog._id} onClick={() => deleteBlog(blog)}>{pendingId === blog._id ? 'Working…' : 'Delete'}</button></div></td>
          </tr>)}</tbody></table></div>
      )}
    </section>
  );
}

export default AdminBlogs;
