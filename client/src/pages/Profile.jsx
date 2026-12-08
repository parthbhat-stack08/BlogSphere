import { useEffect, useState } from 'react';
import api from '../services/api';
import ErrorMessage from '../components/common/ErrorMessage';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

function Profile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: '', bio: '', avatar: '', github: '', twitter: '', linkedin: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  useEffect(() => {
    let active = true;
    api.get('/users/profile')
      .then(({ data }) => {
        if (!active) return;
        const profile = data.data;
        setForm({
          name: profile.name || '', bio: profile.bio || '', avatar: profile.avatar || '',
          github: profile.socialLinks?.github || '', twitter: profile.socialLinks?.twitter || '',
          linkedin: profile.socialLinks?.linkedin || '',
        });
      })
      .catch((err) => { if (active) setError(err.response?.data?.message || 'Unable to load your profile.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const updateField = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleProfileSubmit = async (event) => {
    event.preventDefault(); setError(''); setSuccess(''); setSaving(true);
    try {
      await api.put('/users/profile', {
        name: form.name,
        bio: form.bio,
        avatar: form.avatar,
        socialLinks: { github: form.github, twitter: form.twitter, linkedin: form.linkedin },
      });
      await refreshUser();
      setSuccess('Profile updated successfully.');
    } catch (err) { setError(err.response?.data?.message || 'Unable to update your profile.'); }
    finally { setSaving(false); }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault(); setError(''); setSuccess('');
    if (passwords.newPassword !== passwords.confirmPassword) { setError('New passwords do not match.'); return; }
    setPasswordSaving(true);
    try {
      await api.put('/auth/change-password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSuccess('Password changed successfully.');
    } catch (err) { setError(err.response?.data?.message || 'Unable to change your password.'); }
    finally { setPasswordSaving(false); }
  };

  if (loading) return <section className="container section"><LoadingSpinner message="Loading your profile..." /></section>;

  const textInput = (label, name, type = 'text') => (
    <label style={labelStyle} key={name}>{label}
      <input name={name} type={type} value={form[name]} onChange={updateField} style={inputStyle} />
    </label>
  );

  return (
    <section className="container section">
      <div style={panelStyle}>
        <span className="hero-label">YOUR ACCOUNT</span>
        <h1 className="section-title">Profile</h1>
        <p className="text-muted" style={{ marginTop: 10 }}>{user?.email}</p>
        {error && <ErrorMessage message={error} />}
        {success && <p role="status" style={{ color: '#16794b', marginTop: 16 }}>{success}</p>}

        <form onSubmit={handleProfileSubmit} style={formStyle}>
          {textInput('Name', 'name')}
          {textInput('Avatar URL', 'avatar', 'url')}
          <label style={labelStyle}>Bio
            <textarea name="bio" maxLength={250} rows={4} value={form.bio} onChange={updateField} style={{ ...inputStyle, resize: 'vertical' }} />
          </label>
          {textInput('GitHub URL', 'github', 'url')}
          {textInput('Twitter URL', 'twitter', 'url')}
          {textInput('LinkedIn URL', 'linkedin', 'url')}
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save profile'}</button>
        </form>

        <hr style={{ border: 0, borderTop: '1px solid var(--color-border)', margin: '36px 0' }} />
        <h2 style={{ fontSize: 22, color: 'var(--color-dark)' }}>Change password</h2>
        <form onSubmit={handlePasswordSubmit} style={formStyle}>
          <label style={labelStyle}>Current password
            <input type="password" autoComplete="current-password" minLength={6} required value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} style={inputStyle} />
          </label>
          <label style={labelStyle}>New password
            <input type="password" autoComplete="new-password" minLength={6} required value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} style={inputStyle} />
          </label>
          <label style={labelStyle}>Confirm new password
            <input type="password" autoComplete="new-password" minLength={6} required value={passwords.confirmPassword} onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} style={inputStyle} />
          </label>
          <button type="submit" className="btn btn-primary" disabled={passwordSaving}>{passwordSaving ? 'Updating...' : 'Change password'}</button>
        </form>
      </div>
    </section>
  );
}

const panelStyle = { maxWidth: 700, margin: '0 auto', padding: 32, background: 'white', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' };
const formStyle = { display: 'grid', gap: 18, marginTop: 24 };
const labelStyle = { display: 'grid', gap: 8, color: 'var(--color-dark)', fontWeight: 600 };
const inputStyle = { width: '100%', padding: '13px 15px', border: '1px solid var(--color-border)', borderRadius: 8, background: 'white', font: 'inherit' };

export default Profile;
