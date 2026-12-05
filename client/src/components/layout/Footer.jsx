
import { BookOpen, Globe, Camera } from 'lucide-react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-content">
        <div className="footer-brand-section">
          <Link to="/" className="brand footer-brand">
            <BookOpen size={23} />
            <span>BlogSphere</span>
          </Link>
          <p>Where stories find their audience.</p>
        </div>

        <div className="footer-links">
          <Link to="/blogs">Explore</Link>
          <Link to="/about">About us</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div className="social-links">
          <a href="https://github.com" aria-label="GitHub">
            <Globe size={20} />
          </a>
          <a href="https://instagram.com" aria-label="Instagram">
            <Camera size={20} />
          </a>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© 2026 BlogSphere. All rights reserved.</p>
        <p>Designed with passion.</p>
      </div>
    </footer>
  );
}

export default Footer;
