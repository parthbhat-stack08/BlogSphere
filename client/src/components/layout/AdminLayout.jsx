import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/blogs', label: 'Blogs' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/inquiries', label: 'Inquiries' },
];

function AdminLayout() {
  return (
    <section className="admin-shell container">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div className="admin-sidebar-heading">
          <span className="hero-label">BLOGSPHERE</span>
          <h2>Admin</h2>
        </div>
        <nav className="admin-side-links">
          {links.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `admin-side-link${isActive ? ' active' : ''}`}>
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="admin-content"><Outlet /></div>
    </section>
  );
}

export default AdminLayout;
