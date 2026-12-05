
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CalendarDays, User } from 'lucide-react';
import BlogCard from '../components/blog/BlogCard';

const authors = [
  {
    id: '1',
    name: 'Alex Morgan',
    role: 'Technology Writer',
    bio: 'Alex writes about web development, modern technologies and the future of the digital world.',
    joined: 'December 2025',
    initials: 'AM',
  },
  {
    id: '2',
    name: 'Sarah Williams',
    role: 'Design Writer',
    bio: 'Sarah explores creative thinking, digital design and meaningful user experiences.',
    joined: 'January 2026',
    initials: 'SW',
  },
  {
    id: '3',
    name: 'James Wilson',
    role: 'Lifestyle Writer',
    bio: 'James shares ideas about personal growth, productivity and building better habits.',
    joined: 'February 2026',
    initials: 'JW',
  },
];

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

function AuthorProfile() {
  const { id } = useParams();
  const author = authors.find((item) => item.id === id);

  if (!author) {
    return (
      <section className="container section">
        <h1 className="section-title">Author not found</h1>
        <Link to="/blogs" className="btn btn-primary" style={{ marginTop: 20 }}>
          Browse stories
        </Link>
      </section>
    );
  }

  const authorBlogs = blogs.filter((blog) => blog.author === author.name);

  return (
    <section className="container section">
      <Link to="/blogs" className="view-all">
        <ArrowLeft size={17} /> Back to stories
      </Link>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 25,
          flexWrap: 'wrap',
          marginTop: 35,
          padding: 30,
          background: 'white',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)',
        }}
      >
        <div
          style={{
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: '#e8efff',
            color: 'var(--color-primary)',
            display: 'grid',
            placeItems: 'center',
            fontSize: 30,
            fontWeight: 700,
          }}
        >
          {author.initials}
        </div>

        <div style={{ flex: 1, minWidth: 220 }}>
          <span className="hero-label">BLOGSPHERE AUTHOR</span>
          <h1 className="section-title" style={{ marginTop: 8 }}>
            {author.name}
          </h1>
          <p className="text-muted" style={{ marginTop: 5 }}>
            {author.role}
          </p>
          <p style={{ marginTop: 12, lineHeight: 1.7 }}>
            {author.bio}
          </p>
          <div
            className="text-muted"
            style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 15 }}
          >
            <span><User size={15} /> Writer</span>
            <span><CalendarDays size={15} /> Joined {author.joined}</span>
            <span><BookOpen size={15} /> {authorBlogs.length} stories</span>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 55 }}>
        <span className="hero-label">AUTHOR CONTRIBUTIONS</span>
        <h2 className="section-title" style={{ marginTop: 8 }}>
          Stories by {author.name.split(' ')[0]}
        </h2>

        {authorBlogs.length > 0 ? (
          <div className="blog-grid" style={{ marginTop: 25 }}>
            {authorBlogs.map((blog) => (
              <BlogCard key={blog.id} blog={blog} />
            ))}
          </div>
        ) : (
          <p className="text-muted" style={{ marginTop: 20 }}>
            This author has not published any stories yet.
          </p>
        )}
      </div>
    </section>
  );
}

export default AuthorProfile;
