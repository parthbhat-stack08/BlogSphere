import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import BlogCard from '../components/blog/BlogCard';

const blogs = [
  {
    id: 1,
    category: 'Technology',
    title: 'The Future of Web Development Is More Exciting Than Ever',
    excerpt: 'Explore the technologies and ideas shaping the next generation of the web.',
    author: 'Alex Morgan',
    date: 'Dec 02, 2026',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900',
  },
  {
    id: 2,
    category: 'Design',
    title: 'Designing Digital Experiences That People Remember',
    excerpt: 'A closer look at simplicity, creativity and meaningful user experiences.',
    author: 'Sarah Williams',
    date: 'Dec 01, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=900',
  },
  {
    id: 3,
    category: 'Lifestyle',
    title: 'Why Building Consistent Habits Changes Everything',
    excerpt: 'Small daily improvements can create extraordinary long-term results.',
    author: 'James Wilson',
    date: 'Nov 29, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900',
  },
];

function BlogListing() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const categories = ['All', 'Technology', 'Design', 'Lifestyle'];

  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch =
      blog.title.toLowerCase().includes(search.toLowerCase()) ||
      blog.excerpt.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === 'All' || blog.category === category;

    return matchesSearch && matchesCategory;
  });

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
        {categories.map((item) => (
          <button
            key={item}
            onClick={() => setCategory(item)}
            className="btn"
            style={{
              background: category === item ? 'var(--color-primary)' : 'white',
              color: category === item ? 'white' : 'var(--color-dark)',
              border: '1px solid var(--color-border)',
            }}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="text-muted" style={{ marginBottom: 20 }}>
        {filteredBlogs.length} stories found
      </p>

      <div className="blog-grid">
        {filteredBlogs.map((blog) => (
          <BlogCard key={blog.id} blog={blog} />
        ))}
      </div>

      {filteredBlogs.length === 0 && (
        <p style={{ padding: '40px 0' }}>
          No stories found. Try another search.
        </p>
      )}

      <div style={{ marginTop: 35 }}>
        <Link to="/" className="view-all">← Back to Home</Link>
      </div>
    </section>
  );
}

export default BlogListing;