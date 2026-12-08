import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

function LikeButton({ blogId, initialCount = 0 }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => setCount(initialCount), [initialCount]);
  useEffect(() => {
    let active = true;
    if (user && blogId) api.get(`/blogs/${blogId}/like-status`)
      .then(({ data }) => { if (active) setLiked(Boolean(data.data?.liked)); })
      .catch(() => { if (active) setError('Unable to load like status.'); });
    else setLiked(false);
    return () => { active = false; };
  }, [blogId, user]);

  const toggle = async () => {
    if (!user) return navigate('/login', { state: { from: location } });
    if (pending) return;
    setPending(true); setError('');
    try {
      const { data } = liked
        ? await api.delete(`/blogs/${blogId}/like`)
        : await api.post(`/blogs/${blogId}/like`);
      setLiked(Boolean(data.data?.liked));
      if (Number.isFinite(data.data?.likesCount)) setCount(data.data.likesCount);
      else setCount((value) => Math.max(0, value + (liked ? -1 : 1)));
    } catch (err) { setError(err.response?.data?.message || 'Unable to update like.'); }
    finally { setPending(false); }
  };

  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
    <button type="button" className="btn" onClick={toggle} disabled={pending} aria-pressed={liked} aria-label={liked ? 'Unlike this story' : 'Like this story'} style={buttonStyle}>
      <Heart size={17} fill={liked ? 'currentColor' : 'none'} /> {count} {liked ? 'Liked' : 'Like'}
    </button>
    {error && <small role="alert" style={{ color: '#b42318' }}>{error}</small>}
  </span>;
}

const buttonStyle = { color: 'var(--color-primary)', background: 'white', border: '1px solid var(--color-border)' };
export default LikeButton;
