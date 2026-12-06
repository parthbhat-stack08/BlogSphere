
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import BlogCard from '../components/blog/BlogCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import api from '../services/api';

function BlogListing() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        const [blogsResponse, categoriesResponse] = await Promise.all([
          api.get('/blogs'),
          api.get('/categories'),
        ]);

        setBlogs(blogsResponse.data.data || []);
        setCategories(categoriesResponse.data.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load stories. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        blog.title?.toLowerCase().includes(searchText) ||
        blog.excerpt?.toLowerCase().includes(searchText) ||
        blog.tags?.some((tag) => tag.toLowerCase().includes(searchText));

      const matchesCategory =
        category === 'All' || blog.category?.slug === category;

      return matchesSearch && matchesCategory;
    });
  }, [blogs, search, category]);

  return (
    <section className="container section">
      <span className="hero-label">EXPLORE OUR COMMUNITY</span>
      <h1 className="section-title">Discover stories</h1>
      <p className="text-muted" style={{ marginTop: 12 }}>
        Explore ideas, knowledge and stories from our writers.
      </p>

      <div style={{ marginTop: 30, maxWidth: 500, position: 'relative' }}>
        <Search
          size={19}
          style={{ position: 'absolute', left: 15, top: 14 }}
        />
        <input
          type="search"
          placeholder="Search articles..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '13px 15px 13px 45px',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            background: 'white',
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '25px 0' }}>
        <button
          onClick={() => setCategory('All')}
          className="btn"
          style={{
            background: category === 'All' ? 'var(--color-primary)' : 'white',
            color: category === 'All' ? 'white' : 'var(--color-dark)',
            border: '1px solid var(--color-border)',
          }}
        >
          All
        </button>

        {categories.map((item) => (
          <button
            key={item._id}
            onClick={() => setCategory(item.slug)}
            className="btn"
            style={{
              background: category === item.slug ? 'var(--color-primary)' : 'white',
              color: category === item.slug ? 'white' : 'var(--color-dark)',
              border: '1px solid var(--color-border)',
            }}
          >
            {item.name}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner message="Loading stories..." />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <>
          <p className="text-muted" style={{ marginBottom: 20 }}>
            {filteredBlogs.length} stories found
          </p>

          {filteredBlogs.length > 0 ? (
            <div className="blog-grid">
              {filteredBlogs.map((blog) => (
                <BlogCard key={blog._id} blog={blog} />
              ))}
            </div>
          ) : (
            <p style={{ padding: '40px 0' }}>
              No stories found. Try another search.
            </p>
          )}
        </>
      )}

      <div style={{ marginTop: 35 }}>
        <Link to="/" className="view-all">← Back to Home</Link>
      </div>
    </section>
  );
}

export default BlogListing;
