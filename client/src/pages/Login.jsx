import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/common/ErrorMessage';
import { useAuth } from '../context/AuthContext';

function Login() {
  const { login, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please try again.');
    } finally { setSubmitting(false); }
  };

  return (
    <section className="container section">
      <div style={panelStyle}>
        <span className="hero-label">WELCOME BACK</span>
        <h1 className="section-title">Sign in to BlogSphere</h1>
        <p className="text-muted" style={{ marginTop: 10 }}>Continue reading and sharing stories.</p>
        {error && <ErrorMessage message={error} />}
        <form onSubmit={handleSubmit} style={formStyle}>
          <label style={labelStyle}>Email
            <input type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} style={inputStyle} />
          </label>
          <label style={labelStyle}>Password
            <input type="password" autoComplete="current-password" minLength={6} required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} style={inputStyle} />
          </label>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p className="text-muted" style={{ marginTop: 22 }}>New to BlogSphere? <Link to="/register" className="view-all">Create an account</Link></p>
      </div>
    </section>
  );
}

const panelStyle = { maxWidth: 520, margin: '0 auto', padding: 32, background: 'white', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' };
const formStyle = { display: 'grid', gap: 18, marginTop: 26 };
const labelStyle = { display: 'grid', gap: 8, color: 'var(--color-dark)', fontWeight: 600 };
const inputStyle = { width: '100%', padding: '13px 15px', border: '1px solid var(--color-border)', borderRadius: 8, background: 'white', font: 'inherit' };

export default Login;
