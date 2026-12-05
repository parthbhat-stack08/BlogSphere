
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Mail, Send, Users, PenLine } from 'lucide-react';

function AboutContact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setFormData({
      name: '',
      email: '',
      subject: '',
      message: '',
    });
  };

  return (
    <div>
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
          <div style={{ padding: 25, background: 'white', borderRadius: 14, border: '1px solid var(--color-border)' }}>
            <BookOpen size={28} color="var(--color-primary)" />
            <h3 style={{ marginTop: 15 }}>Our Mission</h3>
            <p className="text-muted" style={{ marginTop: 10, lineHeight: 1.7 }}>
              Make knowledge and meaningful stories accessible to everyone.
            </p>
          </div>

          <div style={{ padding: 25, background: 'white', borderRadius: 14, border: '1px solid var(--color-border)' }}>
            <Users size={28} color="var(--color-primary)" />
            <h3 style={{ marginTop: 15 }}>Our Community</h3>
            <p className="text-muted" style={{ marginTop: 10, lineHeight: 1.7 }}>
              Bring writers and curious readers together in one place.
            </p>
          </div>

          <div style={{ padding: 25, background: 'white', borderRadius: 14, border: '1px solid var(--color-border)' }}>
            <PenLine size={28} color="var(--color-primary)" />
            <h3 style={{ marginTop: 15 }}>Our Vision</h3>
            <p className="text-muted" style={{ marginTop: 10, lineHeight: 1.7 }}>
              Encourage creativity, learning and the freedom to express ideas.
            </p>
          </div>
        </div>
      </section>

      <section className="container section" id="contact">
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <span className="hero-label">GET IN TOUCH</span>
          <h2 className="section-title" style={{ marginTop: 10 }}>
            We'd love to hear from you.
          </h2>
          <p className="text-muted" style={{ marginTop: 12 }}>
            Have a question, suggestion or feedback? Send us a message.
          </p>

          <form onSubmit={handleSubmit} style={{ marginTop: 30, display: 'grid', gap: 16 }}>
            <input
              name="name"
              placeholder="Your name"
              value={formData.name}
              onChange={handleChange}
              required
              style={inputStyle}
            />

            <input
              name="email"
              type="email"
              placeholder="Your email"
              value={formData.email}
              onChange={handleChange}
              required
              style={inputStyle}
            />

            <input
              name="subject"
              placeholder="Subject"
              value={formData.subject}
              onChange={handleChange}
              required
              style={inputStyle}
            />

            <textarea
              name="message"
              placeholder="Write your message..."
              value={formData.message}
              onChange={handleChange}
              required
              rows={5}
              style={{ ...inputStyle, resize: 'vertical' }}
            />

            <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>
              <Send size={17} /> Send message
            </button>

            {submitted && (
              <p style={{ color: 'green' }}>
                Message submitted successfully! Backend connection will be added later.
              </p>
            )}
          </form>

          <p className="text-muted" style={{ marginTop: 25, display: 'flex', gap: 8, alignItems: 'center' }}>
            <Mail size={17} /> contact@blogsphere.com
          </p>
        </div>
      </section>

      <div className="container" style={{ paddingBottom: 50 }}>
        <Link to="/" className="view-all">← Back to Home</Link>
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '14px 16px',
  border: '1px solid var(--color-border)',
  borderRadius: 8,
  outline: 'none',
  background: 'white',
};

export default AboutContact;
