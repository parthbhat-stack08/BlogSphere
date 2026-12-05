
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Send } from 'lucide-react';

function Contact() {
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
    <section className="container section">
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <span className="hero-label">GET IN TOUCH</span>

        <h1 className="section-title" style={{ marginTop: 10 }}>
          We'd love to hear from you.
        </h1>

        <p className="text-muted" style={{ marginTop: 12 }}>
          Have a question, suggestion or feedback? Send us a message.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{ marginTop: 30, display: 'grid', gap: 16 }}
        >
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

          <button
            type="submit"
            className="btn btn-primary"
            style={{ justifySelf: 'start' }}
          >
            <Send size={17} /> Send message
          </button>

          {submitted && (
            <p style={{ color: 'green' }}>
              Demo submission successful! Backend connection is pending.
            </p>
          )}
        </form>

        <p
          className="text-muted"
          style={{ marginTop: 25, display: 'flex', gap: 8, alignItems: 'center' }}
        >
          <Mail size={17} /> contact@blogsphere.com
        </p>

        <Link
          to="/"
          className="view-all"
          style={{ display: 'inline-block', marginTop: 30 }}
        >
          ← Back to Home
        </Link>
      </div>
    </section>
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

export default Contact;
