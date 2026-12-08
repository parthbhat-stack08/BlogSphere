import { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

function BookmarkButton({ blogId }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (user) api.get('/bookmarks').then(({ data }) => {
      if (active) setSaved((data.data || []).some((item) => (item.blog?._id || item.blog) === blogId));
    }).catch(() => { if (active) setError('Unable to load bookmark status.'); });
    else setSaved(false);
    return () => { active = false; };
  }, [blogId, user]);

  const toggle = async () => {
    if (!user) return navigate('/login', { state: { from: location } });
    if (pending) return;
    setPending(true); setError('');
    try {
      if (saved) await api.delete(`/bookmarks/${blogId}`);
      else await api.post(`/bookmarks/${blogId}`);
      setSaved(!saved);
    } catch (err) { setError(err.response?.data?.message || 'Unable to update bookmark.'); }
    finally { setPending(false); }
  };

  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
    <button type="button" className="btn" onClick={toggle} disabled={pending} aria-pressed={saved} style={buttonStyle}>
      <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Bookmarked' : 'Bookmark'}
    </button>
    {error && <small role="alert" style={{ color: '#b42318' }}>{error}</small>}
  </span>;
}

const buttonStyle = { color: 'var(--color-primary)', background: 'white', border: '1px solid var(--color-border)' };
export default BookmarkButton;
