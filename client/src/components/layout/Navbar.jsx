import { BookOpen, Search, Menu } from 'lucide-react';

function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="/" className="brand">
          <BookOpen size={25} />
          <span>BlogSphere</span>
        </a>

        <nav className="nav-links">
          <a href="/">Home</a>
          <a href="#blogs">Explore</a>
          <a href="#about">About</a>
        </nav>

        <div className="nav-actions">
          <button className="icon-button" aria-label="Search">
            <Search size={19} />
          </button>

          <a href="#login" className="login-link">Sign in</a>

          <a href="#register" className="btn btn-primary nav-cta">
            Get started
          </a>

          <button className="mobile-menu" aria-label="Menu">
            <Menu size={22} />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;