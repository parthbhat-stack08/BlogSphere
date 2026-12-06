
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BlogCard from '../components/blog/BlogCard';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

function Home() {
  const [blogs, setBlogs] = useState([]);
  const [featuredBlogs, setFeaturedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const [recentResponse, featuredResponse] = await Promise.all([
          api.get('/blogs/recent'),
          api.get('/blogs/featured'),
        ]);
        setBlogs(recentResponse.data.data || []);
        setFeaturedBlogs(featuredResponse.data.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load latest stories.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  return (
    <>
      <section className="hero container">
        <span className="hero-label">IDEAS WORTH SHARING</span>
        <h1>
          Stories that inspire.
          <br />
          <span>Ideas that matter.</span>
        </h1>
        <p>
          Discover thoughtful stories, fresh perspectives and ideas
          from writers around the world.
        </p>
        <Link to="/blogs" className="btn btn-primary hero-button">
          Explore stories →
        </Link>
        <div className="hero-note">
          <span></span>
          A space for curious minds and creative thinkers
        </div>
      </section>

      <section className="featured-section container" id="blogs">
        <div className="section-heading">
          <div>
            <span className="hero-label">OUR COMMUNITY</span>
            <h2 className="section-title">Featured stories</h2>
          </div>
          <Link to="/blogs" className="view-all">Explore all →</Link>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading latest stories..." />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : featuredBlogs.length > 0 ? (
          <div className="blog-grid">
            {featuredBlogs.slice(0, 3).map((blog) => (
              <BlogCard key={blog._id} blog={blog} />
            ))}
          </div>
        ) : (
          <p className="text-muted">No featured stories yet.</p>
        )}
      </section>

      <section className="featured-section container">
        <div className="section-heading">
          <div>
            <span className="hero-label">FRESHLY PUBLISHED</span>
            <h2 className="section-title">Latest stories</h2>
          </div>
          <Link to="/blogs" className="view-all">Explore all →</Link>
        </div>
        {loading ? (
          <LoadingSpinner message="Loading latest stories..." />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : blogs.length > 0 ? (
          <div className="blog-grid">
            {blogs.slice(0, 3).map((blog) => <BlogCard key={blog._id} blog={blog} />)}
          </div>
        ) : (
          <p className="text-muted">No stories published yet.</p>
        )}
      </section>

      <section className="newsletter">
        <div className="container newsletter-content">
          <span className="hero-label">STAY INSPIRED</span>
          <h2>
            Good ideas deserve
            <br />
            to be shared.
          </h2>
          <p>Join our community of curious readers and creative writers.</p>
          <Link to="/register" className="btn btn-light">
            Join the community →
          </Link>
        </div>
      </section>
    </>
  );
}

export default Home;
