
import { Link, useParams } from 'react-router-dom';
import { Clock3, CalendarDays, ArrowLeft, User } from 'lucide-react';

const blogs = [
  {
    id: 1,
    category: 'Technology',
    title: 'The Future of Web Development Is More Exciting Than Ever',
    excerpt: 'Explore the technologies and ideas shaping the next generation of the web.',
    author: 'Alex Morgan',
    date: 'December 02, 2026',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200',
    content: [
      'Web development continues to evolve with new tools, frameworks and technologies. What once required complex processes can now be built with more accessible and powerful tools.',
      'Modern developers are focusing on performance, accessibility and user experience. React, modern JavaScript and cloud platforms have made it easier to create interactive applications.',
      'The future belongs to developers who keep learning, experiment with new ideas and build solutions that genuinely help people.'
    ]
  },
  {
    id: 2,
    category: 'Design',
    title: 'Designing Digital Experiences That People Remember',
    excerpt: 'A closer look at simplicity, creativity and meaningful user experiences.',
    author: 'Sarah Williams',
    date: 'December 01, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=1200',
    content: [
      'Good design is not just about appearance. It is about making digital experiences simple, useful and enjoyable.',
      'Clear layouts, readable typography and consistent spacing help users understand a website without confusion.',
      'The best experiences combine creativity with usability and always keep the user in mind.'
    ]
  },
  {
    id: 3,
    category: 'Lifestyle',
    title: 'Why Building Consistent Habits Changes Everything',
    excerpt: 'Small daily improvements can create extraordinary long-term results.',
    author: 'James Wilson',
    date: 'November 29, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200',
    content: [
      'Big achievements often begin with small actions repeated consistently.',
      'Building a routine helps turn useful actions into habits. Progress may feel slow at first, but small improvements add up over time.',
      'Start with realistic goals, stay patient and focus on showing up every day.'
    ]
  }
];

function BlogDetail() {
  const { slug } = useParams();
  const blog = blogs.find((item) => String(item.id) === slug);

  if (!blog) {
    return (
      <section className="container section">
        <h1 className="section-title">Article not found</h1>
        <p className="text-muted" style={{ marginTop: 12 }}>
          The article you are looking for does not exist.
        </p>
        <Link to="/blogs" className="btn btn-primary" style={{ marginTop: 24 }}>
          Browse stories
        </Link>
      </section>
    );
  }

  return (
    <article className="container section" style={{ maxWidth: 900 }}>
      <Link to="/blogs" className="view-all">
        <ArrowLeft size={17} /> Back to stories
      </Link>

      <div style={{ marginTop: 35 }}>
        <span className="hero-label">{blog.category}</span>
        <h1 className="section-title" style={{ marginTop: 15, fontSize: 'clamp(30px, 5vw, 48px)' }}>
          {blog.title}
        </h1>

        <p className="text-muted" style={{ marginTop: 15, fontSize: 17 }}>
          {blog.excerpt}
        </p>

        <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', marginTop: 25, color: 'var(--color-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <User size={16} /> {blog.author}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <CalendarDays size={16} /> {blog.date}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <Clock3 size={16} /> {blog.readTime}
          </span>
        </div>
      </div>

      <img
        src={blog.image}
        alt={blog.title}
        style={{
          width: '100%',
          height: 'clamp(220px, 45vw, 460px)',
          objectFit: 'cover',
          borderRadius: 'var(--radius-lg)',
          marginTop: 35
        }}
      />

      <div style={{ maxWidth: 720, margin: '40px auto 0', lineHeight: 1.9, fontSize: 17 }}>
        {blog.content.map((paragraph, index) => (
          <p key={index} style={{ marginBottom: 22 }}>
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  );
}

export default BlogDetail;
