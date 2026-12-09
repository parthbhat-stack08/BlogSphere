import { useEffect, useState } from 'react';
import { FileText, MessageSquare, PenLine, Users } from 'lucide-react';
import api from '../services/api';
import ErrorMessage from '../components/common/ErrorMessage';
import LoadingSpinner from '../components/common/LoadingSpinner';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/admin/stats')
      .then(({ data }) => {
        if (!active) return;
        const result = data.data;
        if (!result || ['users', 'blogs', 'drafts', 'comments', 'newInquiries'].some((key) => !Number.isFinite(result[key]))) {
          setError('The admin statistics response was incomplete.');
          return;
        }
        setStats(result);
      })
      .catch((err) => { if (active) setError(err.response?.data?.message || 'Unable to load admin statistics.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <LoadingSpinner message="Loading admin dashboard..." />;
  if (error) return <div className="admin-page"><ErrorMessage message={error} /></div>;
  if (!stats) return <div className="admin-page"><ErrorMessage message="Admin statistics are unavailable." /></div>;

  const published = Math.max(0, stats.blogs - stats.drafts);
  const values = [
    { label: 'Total users', value: stats.users, icon: <Users size={20} /> },
    { label: 'Published blogs', value: published, icon: <FileText size={20} /> },
    { label: 'Drafts', value: stats.drafts, icon: <PenLine size={20} /> },
    { label: 'Comments', value: stats.comments, icon: <MessageSquare size={20} /> },
    { label: 'New inquiries', value: stats.newInquiries, icon: <MessageSquare size={20} /> },
  ];
  const isEmpty = values.every((item) => item.value === 0);

  return (
    <section className="admin-page">
      <span className="hero-label">ADMINISTRATION</span>
      <h1 className="section-title">Overview</h1>
      <p className="text-muted admin-lead">Current BlogSphere activity at a glance.</p>
      {isEmpty && <p className="admin-empty-note">There is no platform activity to show yet.</p>}
      <div className="admin-stat-grid">
        {values.map((item) => (
          <article className="admin-stat-card" key={item.label}>
            <span className="admin-stat-icon">{item.icon}</span>
            <div><p className="text-muted">{item.label}</p><strong>{item.value}</strong></div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default AdminDashboard;
