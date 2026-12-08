
import { BookOpen, Search, Menu } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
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
          <button className="mobile-menu" aria-label="Menu">
            <Menu size={22} />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
