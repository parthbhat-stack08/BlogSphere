import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, Eye, FileText, Heart, Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../services/api';
import ErrorMessage from '../components/common/ErrorMessage';
import LoadingSpinner from '../components/common/LoadingSpinner';

function Dashboard() {
  const location = useLocation();
  const [blogs, setBlogs] = useState([]);
  const [stats, setStats] = useState({ totalBlogs: 0, drafts: 0, totalViews: 0, totalLikes: 0 });
  const [activeTab, setActiveTab] = useState('published');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.message || '');

  const loadDashboard = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const [blogsResponse, statsResponse] = await Promise.all([
        api.get('/blogs/my/all'),
        api.get('/blogs/my/stats'),
      ]);
      setBlogs(blogsResponse.data.data || []);
      setStats(statsResponse.data.data || { totalBlogs: 0, drafts: 0, totalViews: 0, totalLikes: 0 });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your dashboard.');
    } finally { if (!silent) setLoading(false); }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  const performAction = async (blog, action) => {
    if (action === 'delete' && !window.confirm(`Delete “${blog.title}”? This cannot be undone.`)) return;
    setActionId(blog._id);
    setError('');
    setNotice('');
    try {
      if (action === 'delete') await api.delete(`/blogs/${blog._id}`);
      else await api.patch(`/blogs/${blog._id}/${action}`);
      setNotice(action === 'delete' ? 'Blog deleted.' : `Blog ${action === 'publish' ? 'published' : 'unpublished'}.`);
      await loadDashboard(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to complete this action.');
    } finally { setActionId(''); }
  };

  const visibleBlogs = blogs.filter((blog) => activeTab === 'drafts' ? blog.status === 'draft' : blog.status === 'published');

  if (loading) return <section className="container section"><LoadingSpinner message="Loading your dashboard..." /></section>;

  return (
    <section className="container section">
      <div style={headingStyle}>
        <div>
          <span className="hero-label">YOUR WRITING SPACE</span>
          <h1 className="section-title">Dashboard</h1>
          <p className="text-muted" style={{ marginTop: 10 }}>Manage your stories and track their reach.</p>
        </div>
        <Link to="/blogs/create" className="btn btn-primary"><Plus size={17} /> Create blog</Link>
      </div>

      {error && <ErrorMessage message={error} />}
      {notice && <p role="status" style={noticeStyle}>{notice}</p>}

      <div style={statsGrid}>
        <StatCard icon={<FileText size={20} />} label="Total blogs" value={stats.totalBlogs} />
        <StatCard icon={<BarChart3 size={20} />} label="Drafts" value={stats.drafts} />
        <StatCard icon={<Eye size={20} />} label="Views" value={stats.totalViews} />
        <StatCard icon={<Heart size={20} />} label="Likes" value={stats.totalLikes} />
      </div>

      <div role="tablist" aria-label="Your blogs" style={tabsStyle}>
        <button role="tab" aria-selected={activeTab === 'published'} onClick={() => setActiveTab('published')} style={tabStyle(activeTab === 'published')}>Published</button>
        <button role="tab" aria-selected={activeTab === 'drafts'} onClick={() => setActiveTab('drafts')} style={tabStyle(activeTab === 'drafts')}>Drafts</button>
      </div>

      {visibleBlogs.length === 0 ? (
        <div style={emptyStyle}>
          <h2>{activeTab === 'drafts' ? 'No drafts yet' : 'No published stories yet'}</h2>
          <p className="text-muted" style={{ marginTop: 8 }}>{activeTab === 'drafts' ? 'Save a story as a draft and come back to it later.' : 'Publish a story to share it with readers.'}</p>
          <Link to="/blogs/create" className="view-all" style={{ display: 'inline-block', marginTop: 18 }}>Create a blog →</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {visibleBlogs.map((blog) => (
            <article key={blog._id} style={blogRowStyle}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <span style={statusStyle(blog.status)}>{blog.status}</span>
                <h2 style={{ marginTop: 9, fontSize: 19, color: 'var(--color-dark)' }}>{blog.title}</h2>
                <p className="text-muted" style={{ marginTop: 6 }}>{blog.excerpt}</p>
                <small className="text-muted" style={{ display: 'block', marginTop: 10 }}>
                  {blog.category?.name || 'Uncategorized'} · {blog.viewsCount || 0} views · {blog.likesCount || 0} likes
                </small>
              </div>
              <div style={actionsStyle}>
                <Link to={`/blogs/edit/${blog._id}`} className="btn" style={secondaryButton}><Pencil size={15} /> Edit</Link>
                <button type="button" className="btn" disabled={actionId === blog._id} onClick={() => performAction(blog, blog.status === 'draft' ? 'publish' : 'unpublish')} style={secondaryButton}>
                  {blog.status === 'draft' ? 'Publish' : 'Unpublish'}
                </button>
                <button type="button" className="btn" disabled={actionId === blog._id} onClick={() => performAction(blog, 'delete')} style={deleteButton}><Trash2 size={15} /> Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div style={statCardStyle}>
      <span style={statIconStyle}>{icon}</span>
      <div><p className="text-muted">{label}</p><strong style={{ fontSize: 25, color: 'var(--color-dark)' }}>{value}</strong></div>
    </div>
  );
}

const headingStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' };
const statsGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14, margin: '32px 0 42px' };
const statCardStyle = { display: 'flex', alignItems: 'center', gap: 14, padding: 20, background: 'white', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' };
const statIconStyle = { width: 42, height: 42, borderRadius: 12, display: 'grid', placeItems: 'center', background: '#eef2ff', color: 'var(--color-primary)' };
const tabsStyle = { display: 'flex', gap: 8, borderBottom: '1px solid var(--color-border)', marginBottom: 22 };
const tabStyle = (selected) => ({ padding: '12px 18px', background: 'transparent', color: selected ? 'var(--color-primary)' : 'var(--color-muted)', border: 0, borderBottom: selected ? '2px solid var(--color-primary)' : '2px solid transparent', fontWeight: 600, cursor: 'pointer' });
const blogRowStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 22, flexWrap: 'wrap', padding: 22, background: 'white', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' };
const statusStyle = (status) => ({ display: 'inline-block', padding: '4px 9px', borderRadius: 20, background: status === 'published' ? '#e7f7ef' : '#fff6df', color: status === 'published' ? '#16794b' : '#9a6900', fontSize: 11, fontWeight: 700, textTransform: 'capitalize' });
const actionsStyle = { display: 'flex', gap: 8, flexWrap: 'wrap' };
const secondaryButton = { color: 'var(--color-dark)', background: 'white', border: '1px solid var(--color-border)' };
const deleteButton = { color: '#b42318', background: 'white', border: '1px solid #f2b8b5' };
const emptyStyle = { padding: '45px 20px', textAlign: 'center', background: 'white', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' };
const noticeStyle = { color: '#16794b', margin: '16px 0' };

export default Dashboard;
