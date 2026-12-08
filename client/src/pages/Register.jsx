import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/common/ErrorMessage';
import { useAuth } from '../context/AuthContext';

function Register() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create your account. Please try again.');
    } finally { setSubmitting(false); }
  };

  return (
    <section className="container section">
      <div style={panelStyle}>
        <span className="hero-label">JOIN OUR COMMUNITY</span>
        <h1 className="section-title">Create your account</h1>
        <p className="text-muted" style={{ marginTop: 10 }}>Share your ideas with curious readers.</p>
        {error && <ErrorMessage message={error} />}
        <form onSubmit={handleSubmit} style={formStyle}>
          <label style={labelStyle}>Name
            <input type="text" autoComplete="name" minLength={2} maxLength={50} required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} style={inputStyle} />
          </label>
          <label style={labelStyle}>Email
            <input type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} style={inputStyle} />
          </label>
          <label style={labelStyle}>Password
            <input type="password" autoComplete="new-password" minLength={6} required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} style={inputStyle} />
          </label>
          <label style={labelStyle}>Confirm password
            <input type="password" autoComplete="new-password" minLength={6} required value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} style={inputStyle} />
          </label>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <p className="text-muted" style={{ marginTop: 22 }}>Already a member? <Link to="/login" className="view-all">Sign in</Link></p>
      </div>
    </section>
  );
}

const panelStyle = { maxWidth: 520, margin: '0 auto', padding: 32, background: 'white', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' };
const formStyle = { display: 'grid', gap: 18, marginTop: 26 };
const labelStyle = { display: 'grid', gap: 8, color: 'var(--color-dark)', fontWeight: 600 };
const inputStyle = { width: '100%', padding: '13px 15px', border: '1px solid var(--color-border)', borderRadius: 8, background: 'white', font: 'inherit' };

export default Register;
