import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';
import { useTheme } from './ThemeContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { setTheme } = useTheme();
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('cp_user');
    try {
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('cp_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('cp_token')));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let mounted = true;
    api
      .get('/auth/me')
      .then((res) => {
        if (!mounted) return;
        setUser(res.data);
        localStorage.setItem('cp_user', JSON.stringify(res.data));
        if (res.data?.themePreference) {
          setTheme(res.data.themePreference);
        }
      })
      .catch(() => {
        if (!mounted) return;
        localStorage.removeItem('cp_token');
        localStorage.removeItem('cp_user');
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [token]);

  const saveSession = (authData) => {
    localStorage.setItem('cp_token', authData.token);
    localStorage.setItem('cp_user', JSON.stringify(authData.user));
    setToken(authData.token);
    setUser(authData.user);
    if (authData.user?.themePreference) {
      setTheme(authData.user.themePreference);
    }
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    saveSession(res.data);
    return res.data;
  };

  const register = async (fullName, email, password) => {
    const res = await api.post('/auth/register', { fullName, email, password });
    saveSession(res.data);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network failures during logout
    } finally {
      localStorage.removeItem('cp_token');
      localStorage.removeItem('cp_user');
      setToken(null);
      setUser(null);
    }
  };

  const refreshUser = async () => {
    const res = await api.get('/auth/me');
    setUser(res.data);
    localStorage.setItem('cp_user', JSON.stringify(res.data));
    return res.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
