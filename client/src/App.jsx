import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import BlogCard from './components/blog/BlogCard';

import './App.css';

const blogs = [
  {
    id: 1,
    category: 'Technology',
    title: 'The Future of Web Development Is More Exciting Than Ever',
    excerpt:
      'Explore the technologies and ideas shaping the next generation of the web.',
    author: 'Alex Morgan',
    date: 'Dec 02, 2026',
    readTime: '6 min read',
    image:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900',
  },
  {
    id: 2,
    category: 'Design',
    title: 'Designing Digital Experiences That People Remember',
    excerpt:
      'A closer look at simplicity, creativity and meaningful user experiences.',
    author: 'Sarah Williams',
    date: 'Dec 01, 2026',
    readTime: '5 min read',
    image:
      'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=900',
  },
  {
    id: 3,
    category: 'Lifestyle',
    title: 'Why Building Consistent Habits Changes Everything',
    excerpt:
      'Small daily improvements can create extraordinary long-term results.',
    author: 'James Wilson',
    date: 'Nov 29, 2026',
    readTime: '4 min read',
    image:
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900',
  },
];

function App() {
  return (
    <div className="app">
      <Navbar />

      <main>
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

          <a href="#blogs" className="btn btn-primary hero-button">
            Explore stories →
          </a>

          <div className="hero-note">
            <span></span>
            A space for curious minds and creative thinkers
          </div>
        </section>

        <section className="featured-section container" id="blogs">
          <div className="section-heading">
            <div>
              <span className="hero-label">OUR COMMUNITY</span>
              <h2 className="section-title">Latest stories</h2>
            </div>

            <a href="#blogs" className="view-all">
              Explore all →
            </a>
          </div>

          <div className="blog-grid">
            {blogs.map((blog) => (
              <BlogCard key={blog.id} blog={blog} />
            ))}
          </div>
        </section>

        <section className="newsletter">
          <div className="container newsletter-content">
            <span className="hero-label">STAY INSPIRED</span>

            <h2>
              Good ideas deserve
              <br />
              to be shared.
            </h2>

            <p>
              Join our community of curious readers and creative writers.
            </p>

            <a href="#register" className="btn btn-light">
              Join the community →
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default App;