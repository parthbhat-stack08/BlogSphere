import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import BlogCard from '../components/blog/BlogCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import api from '../services/api';

const initialMeta = { total: 0, page: 1, limit: 10, totalPages: 0 };

function BlogListing() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('');
  const [tag, setTag] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [blogs, setBlogs] = useState([]);
  const [meta, setMeta] = useState(initialMeta);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterError, setFilterError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/categories'), api.get('/tags')])
      .then(([categoriesResponse, tagsResponse]) => {
        if (!active) return;
        setCategories(categoriesResponse.data.data || []);
        setTags(tagsResponse.data.data || []);
      })
      .catch((err) => {
        if (active) setFilterError(err.response?.data?.message || 'Unable to load filters.');
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError('');

    api.get('/blogs', {
      params: { search: debouncedSearch || undefined, category: category || undefined, tag: tag || undefined, sort, page, limit: 10 },
      signal: controller.signal,
    })
      .then(({ data }) => {
        if (!active) return;
        const resultMeta = data.meta || initialMeta;
        setBlogs(data.data || []);
        setMeta(resultMeta);
        if (page > Math.max(1, resultMeta.totalPages)) {
          setPage(Math.max(1, resultMeta.totalPages));
        }
      })
      .catch((err) => {
        if (!active || err.code === 'ERR_CANCELED') return;
        setError(err.response?.data?.message || 'Unable to load stories. Please try again.');
        setBlogs([]);
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; controller.abort(); };
  }, [debouncedSearch, category, tag, sort, page]);

  const updateFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const canGoPrevious = page > 1;
  const canGoNext = page < meta.totalPages;

  return (
    <section className="container section">
      <span className="hero-label">EXPLORE OUR COMMUNITY</span>
      <h1 className="section-title">Discover stories</h1>
      <p className="text-muted" style={{ marginTop: 12 }}>
        Explore ideas, knowledge and stories from our writers.
      </p>

      <div style={{ marginTop: 30, position: 'relative' }}>
        <Search size={19} style={{ position: 'absolute', left: 15, top: 14 }} />
        <input
          type="search"
          aria-label="Search stories"
          placeholder="Search articles..."
          value={search}
          onChange={(event) => updateFilter(setSearch, event.target.value)}
          style={inputStyle}
        />
      </div>

      <div style={filtersStyle}>
        <label style={labelStyle}>
          Category
          <select value={category} onChange={(event) => updateFilter(setCategory, event.target.value)} style={selectStyle}>
            <option value="">All categories</option>
            {categories.map((item) => <option key={item._id} value={item.slug}>{item.name}</option>)}
          </select>
        </label>
        <label style={labelStyle}>
          Tag
          <select value={tag} onChange={(event) => updateFilter(setTag, event.target.value)} style={selectStyle}>
            <option value="">All tags</option>
            {tags.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label style={labelStyle}>
          Sort by
          <select value={sort} onChange={(event) => updateFilter(setSort, event.target.value)} style={selectStyle}>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="mostViewed">Most Viewed</option>
            <option value="mostLiked">Most Liked</option>
          </select>
        </label>
      </div>

      {filterError && <div style={{ marginBottom: 16 }}><ErrorMessage message={filterError} /></div>}
      {loading ? <LoadingSpinner message="Loading stories..." /> : error ? <ErrorMessage message={error} /> : (
        <>
          <p className="text-muted" style={{ marginBottom: 20 }}>
            {meta.total} {meta.total === 1 ? 'story' : 'stories'} found
          </p>
          {blogs.length > 0 ? (
            <div className="blog-grid">
              {blogs.map((blog) => <BlogCard key={blog._id} blog={blog} />)}
            </div>
          ) : (
            <p style={emptyStyle}>No stories found. Try changing your search or filters.</p>
          )}

          <nav aria-label="Blog listing pages" style={paginationStyle}>
            <button type="button" className="btn" disabled={!canGoPrevious || loading} onClick={() => setPage((current) => Math.max(1, current - 1))} style={pageButtonStyle}>
              Previous
            </button>
            <span className="text-muted" aria-live="polite">
              Page {page} of {meta.totalPages}
            </span>
            <button type="button" className="btn" disabled={!canGoNext || loading} onClick={() => setPage((current) => current + 1)} style={pageButtonStyle}>
              Next
            </button>
          </nav>
        </>
      )}

      <div style={{ marginTop: 35 }}>
        <Link to="/" className="view-all">← Back to Home</Link>
      </div>
    </section>
  );
}

const inputStyle = { width: '100%', boxSizing: 'border-box', padding: '13px 15px 13px 45px', border: '1px solid var(--color-border)', borderRadius: 8, background: 'white' };
const filtersStyle = { display: 'flex', alignItems: 'end', gap: 14, flexWrap: 'wrap', margin: '22px 0 28px' };
const labelStyle = { display: 'grid', gap: 7, minWidth: 170, color: 'var(--color-muted)', fontSize: 14 };
const selectStyle = { padding: '11px 12px', border: '1px solid var(--color-border)', borderRadius: 8, background: 'white', color: 'var(--color-dark)', font: 'inherit' };
const emptyStyle = { padding: '40px 0', color: 'var(--color-muted)' };
const paginationStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, marginTop: 32 };
const pageButtonStyle = { border: '1px solid var(--color-border)', background: 'white', color: 'var(--color-dark)' };

export default BlogListing;
