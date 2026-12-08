import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ErrorMessage from '../components/common/ErrorMessage';
import LoadingSpinner from '../components/common/LoadingSpinner';
import BlogEditorForm from '../components/blog/BlogEditorForm';

function EditBlog() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!/^[a-f\d]{24}$/i.test(id || '')) {
        setError('Invalid blog ID.');
        setLoading(false);
        return;
      }
      try {
        const [mineResponse, categoriesResponse] = await Promise.all([
          api.get('/blogs/my/all'),
          api.get('/categories'),
        ]);
        let match = (mineResponse.data.data || []).find((item) => item._id === id);

        // Admins may edit another author's post; the authenticated backend permits
        // draft lookup for admins while public ID reads remain published-only.
        if (!match && user?.role === 'admin') {
          const response = await api.get(`/blogs/${id}`);
          match = response.data.data;
        }

        if (match) {
          const authorId = typeof match.author === 'object' ? match.author?._id : match.author;
          if (user?.role !== 'admin' && authorId !== user?._id) {
            setError('You do not have permission to edit this blog.');
          } else {
            setBlog(match);
            setCategories(categoriesResponse.data.data || []);
          }
        } else {
          setError('Blog not found or you do not have permission to edit it.');
          setCategories(categoriesResponse.data.data || []);
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Unable to load this blog.');
      } finally { if (active) setLoading(false); }
    };
    load();
    return () => { active = false; };
  }, [id, user]);

  const handleSubmit = async (fields) => {
    setSaving(true);
    setError('');
    try {
      await api.put(`/blogs/${id}`, fields);
      navigate('/dashboard', { replace: true, state: { message: 'Blog updated successfully.' } });
    } catch (err) { setError(err.response?.data?.message || 'Unable to save this blog.'); }
    finally { setSaving(false); }
  };

  if (loading) return <section className="container section"><LoadingSpinner message="Loading blog..." /></section>;
  if (!blog) {
    return (
      <section className="container section">
        <h1 className="section-title">Unable to edit blog</h1>
        <ErrorMessage message={error || 'Blog not found.'} />
        <Link to="/dashboard" className="btn btn-primary" style={{ marginTop: 20 }}>Back to dashboard</Link>
      </section>
    );
  }

  return (
    <section className="container section">
      <Link to="/dashboard" className="view-all">← Back to dashboard</Link>
      <div style={{ marginTop: 28 }}>
        <span className="hero-label">UPDATE YOUR STORY</span>
        <h1 className="section-title">Edit blog</h1>
        <p className="text-muted" style={{ marginTop: 10 }}>Current status: {blog.status}</p>
      </div>
      <BlogEditorForm categories={categories} initialBlog={blog} busy={saving} error={error} onSubmit={handleSubmit} editing />
    </section>
  );
}

export default EditBlog;
