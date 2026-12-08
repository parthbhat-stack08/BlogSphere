import { useEffect, useState } from 'react';
import ErrorMessage from '../common/ErrorMessage';

function BlogEditorForm({ categories, initialBlog, busy, error, onSubmit, editing = false }) {
  const [form, setForm] = useState({ title: '', excerpt: '', content: '', coverImage: '', category: '', tags: '' });

  useEffect(() => {
    setForm({
      title: initialBlog?.title || '',
      excerpt: initialBlog?.excerpt || '',
      content: initialBlog?.content || '',
      coverImage: initialBlog?.coverImage || '',
      category: initialBlog?.category?._id || initialBlog?.category || '',
      tags: initialBlog?.tags?.join(', ') || '',
    });
  }, [initialBlog]);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    const tags = form.tags.split(',').map((tag) => tag.trim()).filter(Boolean);
    const status = editing ? undefined : event.nativeEvent.submitter?.value || 'draft';
    onSubmit({
      title: form.title.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content.trim(),
      coverImage: form.coverImage.trim(),
      category: form.category,
      tags,
      ...(status ? { status } : {}),
    });
  };

  return (
    <form onSubmit={submit} style={formStyle}>
      {error && <ErrorMessage message={error} />}
      <label style={labelStyle}>Title
        <input name="title" value={form.title} onChange={update} minLength={5} maxLength={150} required style={inputStyle} />
      </label>
      <label style={labelStyle}>Excerpt
        <textarea name="excerpt" value={form.excerpt} onChange={update} maxLength={250} rows={3} required style={{ ...inputStyle, resize: 'vertical' }} />
      </label>
      <label style={labelStyle}>Content
        <textarea name="content" value={form.content} onChange={update} rows={12} required style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.7 }} />
      </label>
      <label style={labelStyle}>Category
        <select name="category" value={form.category} onChange={update} required style={inputStyle}>
          <option value="">Choose a category</option>
          {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
        </select>
      </label>
      <label style={labelStyle}>Tags <span className="text-muted" style={{ fontWeight: 400 }}>(comma separated)</span>
        <input name="tags" value={form.tags} onChange={update} placeholder="React, JavaScript, Learning" style={inputStyle} />
      </label>
      <label style={labelStyle}>Cover image URL
        <input name="coverImage" type="url" value={form.coverImage} onChange={update} placeholder="https://example.com/image.jpg" style={inputStyle} />
      </label>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
        {editing ? (
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button>
        ) : (
          <>
            <button className="btn" type="submit" value="draft" disabled={busy} style={{ background: 'white', border: '1px solid var(--color-border)' }}>
              {busy ? 'Saving...' : 'Save draft'}
            </button>
            <button className="btn btn-primary" type="submit" value="published" disabled={busy}>
              {busy ? 'Saving...' : 'Publish'}
            </button>
          </>
        )}
      </div>
    </form>
  );
}

const formStyle = { display: 'grid', gap: 18, marginTop: 26, maxWidth: 820 };
const labelStyle = { display: 'grid', gap: 8, color: 'var(--color-dark)', fontWeight: 600 };
const inputStyle = { width: '100%', padding: '13px 15px', border: '1px solid var(--color-border)', borderRadius: 8, background: 'white', font: 'inherit' };

export default BlogEditorForm;
