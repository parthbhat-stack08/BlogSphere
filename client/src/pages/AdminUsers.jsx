import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ErrorMessage from '../components/common/ErrorMessage';
import LoadingSpinner from '../components/common/LoadingSpinner';

function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [roleDrafts, setRoleDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadUsers = useCallback(async () => {
    setError('');
    try { const { data } = await api.get('/admin/users'); setUsers(data.data || []); setRoleDrafts({}); }
    catch (err) { setError(err.response?.data?.message || 'Unable to load users.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadUsers(); }, [loadUsers]);

  const saveRole = async (target) => {
    const role = roleDrafts[target._id] || target.role;
    if (role === target.role) return;
    if (window.confirm(`Change ${target.name} from ${target.role} to ${role}?`)) {
      setPendingId(target._id); setError(''); setNotice('');
      try { const { data } = await api.patch(`/admin/users/${target._id}/role`, { role }); setNotice(data.message || 'User role updated.'); await loadUsers(); }
      catch (err) { setError(err.response?.data?.message || 'Unable to update user role.'); }
      finally { setPendingId(''); }
    } else setRoleDrafts((drafts) => ({ ...drafts, [target._id]: target.role }));
  };

  const toggleSuspension = async (target) => {
    const isSuspended = !target.isSuspended;
    const action = isSuspended ? 'Suspend' : 'Reactivate';
    if (!window.confirm(`${action} ${target.name}'s account?`)) return;
    setPendingId(target._id); setError(''); setNotice('');
    try { const { data } = await api.patch(`/admin/users/${target._id}/status`, { isSuspended }); setNotice(data.message || 'User status updated.'); await loadUsers(); }
    catch (err) { setError(err.response?.data?.message || 'Unable to update account status.'); }
    finally { setPendingId(''); }
  };

  if (loading) return <LoadingSpinner message="Loading users..." />;
  return (
    <section className="admin-page">
      <span className="hero-label">PEOPLE</span><h1 className="section-title">Users</h1><p className="text-muted admin-lead">Manage roles and account access.</p>
      {error && <ErrorMessage message={error} />}{notice && <p className="admin-notice" role="status">{notice}</p>}
      {users.length === 0 ? <p className="admin-empty-note">There are no users to display.</p> : (
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>User</th><th>Email</th><th>Role</th><th>Account</th><th>Actions</th></tr></thead><tbody>
          {users.map((item) => {
            const isSelf = item._id === (currentUser?._id || currentUser?.id);
            const role = roleDrafts[item._id] || item.role;
            return <tr key={item._id}>
              <td><div className="admin-user-cell">{item.avatar && <img src={item.avatar} alt="" />}<span>{item.name}{isSelf && <small> (you)</small>}</span></div></td>
              <td>{item.email}</td>
              <td><div className="admin-actions"><select aria-label={`Role for ${item.name}`} className="admin-control" value={role} disabled={isSelf || pendingId === item._id} onChange={(event) => setRoleDrafts((drafts) => ({ ...drafts, [item._id]: event.target.value }))}><option value="user">User</option><option value="admin">Admin</option></select><button type="button" className="btn admin-secondary" disabled={isSelf || pendingId === item._id || role === item.role} onClick={() => saveRole(item)}>Save</button></div>{isSelf && <small className="admin-muted">Your own admin role is protected.</small>}</td>
              <td><span className={`admin-status ${!item.isSuspended ? 'is-active' : ''}`}>{item.isSuspended ? 'Suspended' : 'Active'}</span></td>
              <td><button type="button" className={`btn ${item.isSuspended ? 'admin-secondary' : 'admin-danger'}`} disabled={isSelf || pendingId === item._id} onClick={() => toggleSuspension(item)}>{isSelf ? 'Your account' : item.isSuspended ? 'Activate' : 'Suspend'}</button>{isSelf && <small className="admin-muted"> Self-suspension disabled.</small>}</td>
            </tr>;
          })}
        </tbody></table></div>
      )}
    </section>
  );
}

export default AdminUsers;
