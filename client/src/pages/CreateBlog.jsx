import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import BlogEditorForm from '../components/blog/BlogEditorForm';

function CreateBlog() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/categories')
      .then(({ data }) => { if (active) setCategories(data.data || []); })
      .catch((err) => { if (active) setError(err.response?.data?.message || 'Unable to load categories.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleSubmit = async (blog) => {
    setError('');
    setSaving(true);
    try {
      await api.post('/blogs', blog);
      navigate('/dashboard', { replace: true, state: { message: 'Blog created successfully.' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create this blog.');
    } finally { setSaving(false); }
  };

  return (
    <section className="container section">
      <Link to="/dashboard" className="view-all">← Back to dashboard</Link>
      <div style={{ marginTop: 28 }}>
        <span className="hero-label">SHARE YOUR IDEAS</span>
        <h1 className="section-title">Create a blog</h1>
        <p className="text-muted" style={{ marginTop: 10 }}>Write a draft or publish your story when it is ready.</p>
      </div>
      {loading ? <LoadingSpinner message="Loading categories..." /> : (
        <BlogEditorForm categories={categories} busy={saving} error={error} onSubmit={handleSubmit} />
      )}
    </section>
  );
}

export default CreateBlog;
