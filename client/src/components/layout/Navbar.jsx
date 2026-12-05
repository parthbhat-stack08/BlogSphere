
import { BookOpen, Search, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <BookOpen size={25} />
          <span>BlogSphere</span>
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/blogs">Explore</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>

        <div className="nav-actions">
          <button className="icon-button" aria-label="Search">
            <Search size={19} />
          </button>
          <Link to="/login" className="login-link">Sign in</Link>
          <Link to="/register" className="btn btn-primary nav-cta">
            Get started
          </Link>
          <button className="mobile-menu" aria-label="Menu">
            <Menu size={22} />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
