import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import ErrorMessage from '../components/common/ErrorMessage';
import LoadingSpinner from '../components/common/LoadingSpinner';

const blankForm = { name: '', slug: '', description: '' };

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pendingId, setPendingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadCategories = useCallback(async () => {
    setError('');
    try { const { data } = await api.get('/categories'); setCategories(data.data || []); }
    catch (err) { setError(err.response?.data?.message || 'Unable to load categories.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadCategories(); }, [loadCategories]);

  const resetForm = () => { setForm(blankForm); setEditingId(''); };
  const submit = async (event) => {
    event.preventDefault();
    const payload = { name: form.name.trim(), description: form.description.trim(), ...(form.slug.trim() ? { slug: form.slug.trim() } : {}) };
    if (!payload.name || payload.description.length > 200) {
      setError('Enter a category name and keep the description within 200 characters.');
      return;
    }
    setSaving(true); setError(''); setNotice('');
    try {
      const response = editingId
        ? await api.put(`/categories/${editingId}`, payload)
        : await api.post('/categories', payload);
      setNotice(response.data.message || (editingId ? 'Category updated.' : 'Category created.'));
      resetForm(); await loadCategories();
    } catch (err) { setError(err.response?.data?.message || 'Unable to save category.'); }
    finally { setSaving(false); }
  };

  const edit = (category) => {
    setEditingId(category._id);
    setForm({ name: category.name || '', slug: category.slug || '', description: category.description || '' });
    setError(''); setNotice('');
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete category “${category.name}”? Categories used by blogs cannot be deleted.`)) return;
    setPendingId(category._id); setError(''); setNotice('');
    try { const { data } = await api.delete(`/categories/${category._id}`); setNotice(data.message || 'Category deleted.'); await loadCategories(); }
    catch (err) { setError(err.response?.data?.message || 'Unable to delete category.'); }
    finally { setPendingId(''); }
  };

  if (loading) return <LoadingSpinner message="Loading categories..." />;
  return (
    <section className="admin-page">
      <span className="hero-label">CONTENT ORGANIZATION</span><h1 className="section-title">Categories</h1><p className="text-muted admin-lead">Create and maintain the categories used by stories.</p>
      {error && <ErrorMessage message={error} />}{notice && <p className="admin-notice" role="status">{notice}</p>}
      <form onSubmit={submit} className="admin-form-card">
        <h2>{editingId ? 'Edit category' : 'Add a category'}</h2>
        <div className="admin-form-grid">
          <label className="admin-form-label">Name<input className="admin-control" required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></label>
          <label className="admin-form-label">Slug<input className="admin-control" placeholder="Generated from name if blank" value={form.slug} onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))} /></label>
          <label className="admin-form-label admin-form-wide">Description<textarea className="admin-control" maxLength={200} rows={3} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} /></label>
        </div>
        <div className="admin-actions"><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Create category'}</button>{editingId && <button type="button" className="btn admin-secondary" onClick={resetForm}>Cancel</button>}</div>
      </form>
      {categories.length === 0 ? <p className="admin-empty-note">No categories found.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Slug</th><th>Description</th><th>Actions</th></tr></thead><tbody>
        {categories.map((category) => <tr key={category._id}><td>{category.name}</td><td>{category.slug}</td><td>{category.description || '—'}</td><td><div className="admin-actions"><button type="button" className="btn admin-secondary" onClick={() => edit(category)}>Edit</button><button type="button" className="btn admin-danger" disabled={pendingId === category._id} onClick={() => remove(category)}>{pendingId === category._id ? 'Deleting…' : 'Delete'}</button></div></td></tr>)}
      </tbody></table></div>}
    </section>
  );
}

export default AdminCategories;
