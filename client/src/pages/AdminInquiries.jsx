import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import ErrorMessage from '../components/common/ErrorMessage';
import LoadingSpinner from '../components/common/LoadingSpinner';

function AdminInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadInquiries = useCallback(async () => {
    setError('');
    try { const { data } = await api.get('/admin/inquiries'); setInquiries(data.data || []); }
    catch (err) { setError(err.response?.data?.message || 'Unable to load inquiries.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadInquiries(); }, [loadInquiries]);

  const updateStatus = async (inquiry, status) => {
    if (status === inquiry.status || !['read', 'resolved'].includes(status)) return;
    setPendingId(inquiry._id); setError(''); setNotice('');
    try {
      const { data } = await api.patch(`/admin/inquiries/${inquiry._id}/status`, { status });
      setNotice(data.message || 'Inquiry status updated.'); await loadInquiries();
    } catch (err) { setError(err.response?.data?.message || 'Unable to update inquiry status.'); }
    finally { setPendingId(''); }
  };

  if (loading) return <LoadingSpinner message="Loading inquiries..." />;
  return (
    <section className="admin-page">
      <span className="hero-label">CONTACT</span><h1 className="section-title">Inquiries</h1><p className="text-muted admin-lead">Review messages submitted through the contact form.</p>
      {error && <ErrorMessage message={error} />}{notice && <p className="admin-notice" role="status">{notice}</p>}
      {inquiries.length === 0 ? <p className="admin-empty-note">There are no inquiries yet.</p> : <div className="admin-inquiry-list">
        {inquiries.map((inquiry) => <article className="admin-inquiry-card" key={inquiry._id}>
          <div className="admin-inquiry-heading"><div><h2>{inquiry.subject}</h2><p className="text-muted">{inquiry.name} · <a href={`mailto:${inquiry.email}`}>{inquiry.email}</a></p></div>
            <label className="admin-filter-label">Status<select className="admin-control" value={inquiry.status} disabled={pendingId === inquiry._id} onChange={(event) => updateStatus(inquiry, event.target.value)}><option value="new" disabled>New</option><option value="read">Read</option><option value="resolved">Resolved</option></select></label>
          </div>
          <p className="admin-inquiry-message">{inquiry.message}</p>
          <small className="admin-muted">Submitted {inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleString() : 'date unavailable'}</small>
        </article>)}
      </div>}
    </section>
  );
}

export default AdminInquiries;
