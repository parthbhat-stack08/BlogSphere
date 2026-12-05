
import { BookOpen, Users, PenLine } from 'lucide-react';

function About() {
  return (
    <section className="container section">
      <span className="hero-label">OUR STORY</span>
      <h1 className="section-title" style={{ marginTop: 10 }}>
        About BlogSphere
      </h1>

      <p style={{ maxWidth: 750, lineHeight: 1.9, marginTop: 20, fontSize: 17 }}>
        BlogSphere is a space where ideas, experiences and stories come
        together. Our goal is to give writers a platform to share their
        knowledge and readers a place to discover fresh perspectives.
      </p>

      <div className="blog-grid" style={{ marginTop: 40 }}>
        <div style={cardStyle}>
          <BookOpen size={28} color="var(--color-primary)" />
          <h3 style={{ marginTop: 15 }}>Our Mission</h3>
          <p className="text-muted" style={descriptionStyle}>
            Make knowledge and meaningful stories accessible to everyone.
          </p>
        </div>

        <div style={cardStyle}>
          <Users size={28} color="var(--color-primary)" />
          <h3 style={{ marginTop: 15 }}>Our Community</h3>
          <p className="text-muted" style={descriptionStyle}>
            Bring writers and curious readers together in one place.
          </p>
        </div>

        <div style={cardStyle}>
          <PenLine size={28} color="var(--color-primary)" />
          <h3 style={{ marginTop: 15 }}>Our Vision</h3>
          <p className="text-muted" style={descriptionStyle}>
            Encourage creativity, learning and the freedom to express ideas.
          </p>
        </div>
      </div>
    </section>
  );
}

const cardStyle = {
  padding: 25,
  background: 'white',
  borderRadius: 14,
  border: '1px solid var(--color-border)',
};

const descriptionStyle = {
  marginTop: 10,
  lineHeight: 1.7,
};

export default About;
