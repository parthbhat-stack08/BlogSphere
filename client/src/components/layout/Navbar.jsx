
import { BookOpen, Search, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobileMenu = () => setMobileOpen(false);

  const handleLogout = () => {
    logout();
    closeMobileMenu();
    navigate('/');
  };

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
          {!loading && (user ? (
            <>
              <Link to="/dashboard" className="login-link">Dashboard</Link>
              {user.role === 'admin' && <Link to="/admin" className="login-link">Admin</Link>}
              <Link to="/bookmarks" className="login-link">Bookmarks</Link>
              <Link to="/profile" className="login-link" aria-label={`Profile for ${user.name}`}>
                {user.name}
              </Link>
              <button type="button" className="login-link" onClick={handleLogout} style={{ background: 'none', border: 0, cursor: 'pointer' }}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="login-link">Sign in</Link>
              <Link to="/register" className="btn btn-primary nav-cta">Get started</Link>
            </>
          ))}
          <button type="button" className="mobile-menu" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {mobileOpen && <nav className="mobile-nav-panel" aria-label="Mobile navigation">
          <Link to="/" onClick={closeMobileMenu}>Home</Link><Link to="/blogs" onClick={closeMobileMenu}>Explore</Link><Link to="/about" onClick={closeMobileMenu}>About</Link><Link to="/contact" onClick={closeMobileMenu}>Contact</Link>
          {!loading && (user ? <>
            <Link to="/dashboard" onClick={closeMobileMenu}>Dashboard</Link>
            {user.role === 'admin' && <Link to="/admin" onClick={closeMobileMenu}>Admin</Link>}
            <Link to="/bookmarks" onClick={closeMobileMenu}>Bookmarks</Link><Link to="/profile" onClick={closeMobileMenu}>Profile</Link>
            <button type="button" onClick={handleLogout}>Sign out</button>
          </> : <><Link to="/login" onClick={closeMobileMenu}>Sign in</Link><Link to="/register" onClick={closeMobileMenu}>Get started</Link></>)}
        </nav>}
      </div>
    </header>
  );
}

export default Navbar;
