import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import ErrorMessage from '../common/ErrorMessage';
import LoadingSpinner from '../common/LoadingSpinner';

function CommentSection({ blogId }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editContent, setEditContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadComments = useCallback(async () => {
    setError('');
    try { const { data } = await api.get(`/blogs/${blogId}/comments`); setComments(data.data || []); }
    catch (err) { setError(err.response?.data?.message || 'Unable to load comments.'); }
    finally { setLoading(false); }
  }, [blogId]);
  useEffect(() => { loadComments(); }, [loadComments]);

  const submit = async (event) => {
    event.preventDefault();
    if (!user) return navigate('/login', { state: { from: location } });
    const trimmed = content.trim();
    if (!trimmed || trimmed.length > 1000) return setError('Write between 1 and 1000 characters.');
    setPending(true); setError(''); setNotice('');
    try { await api.post(`/blogs/${blogId}/comments`, { content: trimmed }); setContent(''); setNotice('Comment posted.'); await loadComments(); }
    catch (err) { setError(err.response?.data?.message || 'Unable to post comment.'); }
    finally { setPending(false); }
  };

  const saveEdit = async (id) => {
    const trimmed = editContent.trim();
    if (!trimmed || trimmed.length > 1000) return setError('Write between 1 and 1000 characters.');
    setPending(true); setError('');
    try { await api.put(`/comments/${id}`, { content: trimmed }); setEditingId(''); setNotice('Comment updated.'); await loadComments(); }
    catch (err) { setError(err.response?.data?.message || 'Unable to update comment.'); }
    finally { setPending(false); }
  };

  const remove = async (comment) => {
    if (!window.confirm('Delete this comment?')) return;
    setPending(true); setError(''); setNotice('');
    try { await api.delete(`/comments/${comment._id}`); setNotice('Comment deleted.'); await loadComments(); }
    catch (err) { setError(err.response?.data?.message || 'Unable to delete comment.'); }
    finally { setPending(false); }
  };

  return <section aria-labelledby="comments-heading" style={sectionStyle}>
    <h2 id="comments-heading" className="section-title" style={{ fontSize: 26 }}>Comments ({comments.length})</h2>
    {error && <div style={{ marginTop: 16 }}><ErrorMessage message={error} /></div>}
    {notice && <p role="status" style={{ color: '#16794b', marginTop: 12 }}>{notice}</p>}
    <form onSubmit={submit} style={{ marginTop: 20 }}>
      <label htmlFor="new-comment" className="text-muted">Join the conversation</label>
      <textarea id="new-comment" value={content} onChange={(event) => setContent(event.target.value)} maxLength={1000} rows={4} placeholder={user ? 'Write a thoughtful comment…' : 'Sign in to join the conversation'} style={textareaStyle} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <small className="text-muted">{content.length}/1000</small>
        {user ? <button className="btn btn-primary" type="submit" disabled={pending || !content.trim()}>Post comment</button> : <button className="btn btn-primary" type="button" onClick={() => navigate('/login', { state: { from: location } })}>Sign in to comment</button>}
      </div>
    </form>
    <div style={{ marginTop: 28 }}>
      {loading ? <LoadingSpinner message="Loading comments…" /> : comments.length === 0 ? <p className="text-muted">No comments yet. Start the conversation.</p> : comments.map((comment) => {
        const own = user && (comment.author?._id === user._id || comment.author?._id === user.id);
        const canDelete = own || user?.role === 'admin';
        return <article key={comment._id} style={commentStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {comment.author?.avatar && <img src={comment.author.avatar} alt="" style={avatarStyle} />}
            <strong>{comment.author?.name || 'Reader'}</strong>
            <small className="text-muted">{new Date(comment.createdAt).toLocaleString()}</small>
          </div>
          {editingId === comment._id ? <div style={{ marginTop: 12 }}>
            <textarea aria-label="Edit comment" value={editContent} onChange={(event) => setEditContent(event.target.value)} maxLength={1000} rows={3} style={textareaStyle} />
            <button className="btn btn-primary" type="button" disabled={pending} onClick={() => saveEdit(comment._id)}>Save</button>{' '}
            <button className="btn" type="button" onClick={() => setEditingId('')}>Cancel</button>
          </div> : <p style={{ marginTop: 12, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{comment.content}</p>}
          {(own || canDelete) && editingId !== comment._id && <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
            {own && <button type="button" onClick={() => { setEditingId(comment._id); setEditContent(comment.content); }} style={textButton}>Edit</button>}
            {canDelete && <button type="button" disabled={pending} onClick={() => remove(comment)} style={textButton}>Delete</button>}
          </div>}
          {!user && <Link to="/login" state={{ from: location }} style={textButton}>Sign in</Link>}
        </article>;
      })}
    </div>
  </section>;
}

const sectionStyle = { maxWidth: 720, margin: '55px auto 0', paddingTop: 32, borderTop: '1px solid var(--color-border)' };
const textareaStyle = { display: 'block', width: '100%', boxSizing: 'border-box', margin: '10px 0 12px', padding: 14, border: '1px solid var(--color-border)', borderRadius: 10, font: 'inherit', resize: 'vertical' };
const commentStyle = { padding: '18px 0', borderBottom: '1px solid var(--color-border)' };
const avatarStyle = { width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' };
const textButton = { border: 0, padding: 0, background: 'none', color: 'var(--color-primary)', cursor: 'pointer' };
export default CommentSection;
