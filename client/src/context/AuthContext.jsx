import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('token')));

  useEffect(() => {
    let active = true;
    if (!token) {
      setLoading(false);
      setUser(null);
      return () => { active = false; };
    }

    api.get('/auth/me')
      .then(({ data }) => { if (active) setUser(data.data); })
      .catch(() => {
        localStorage.removeItem('token');
        if (active) { setToken(null); setUser(null); }
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [token]);

  const acceptSession = ({ user: nextUser, token: nextToken }) => {
    localStorage.setItem('token', nextToken);
    setToken(nextToken);
    setUser(nextUser);
  };

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    acceptSession(data.data);
    return data;
  };

  const register = async (details) => {
    const { data } = await api.post('/auth/register', details);
    acceptSession(data.data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    const { data } = await api.get('/auth/me');
    setUser(data.data);
    return data.data;
  };

  const value = { user, token, loading, login, register, logout, refreshUser };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

// The context hook is exported beside its provider for a single auth entry point.
// eslint-disable-next-line react-refresh/only-export-components
export { AuthProvider, useAuth };
