import { BookOpen, Globe, Camera } from 'lucide-react';

function Footer() {
  return (
    <footer className="footer" id="about">
      <div className="container footer-content">
        <div className="footer-brand-section">
          <a href="/" className="brand footer-brand">
            <BookOpen size={23} />
            <span>BlogSphere</span>
          </a>

          <p>Where stories find their audience.</p>
        </div>

        <div className="footer-links">
          <a href="#blogs">Explore</a>
          <a href="#about">About us</a>
          <a href="#contact">Contact</a>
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