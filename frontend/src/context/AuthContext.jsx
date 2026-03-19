import { createContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('docpilot_token');
    const savedUser = localStorage.getItem('docpilot_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: jwt, role } = res.data.data;

    // Decode minimal user info from JWT
    const payload = JSON.parse(atob(jwt.split('.')[1]));
    const userData = { id: payload.id, role };

    localStorage.setItem('docpilot_token', jwt);
    localStorage.setItem('docpilot_user', JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
    toast.success('Welcome back!');
    return userData;
  }, []);

  const register = useCallback(async (username, email, password) => {
    await api.post('/auth/register', { username, email, password });
    toast.success('Registration successful! Please log in.');
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore — logout is client-side anyway
    }
    localStorage.removeItem('docpilot_token');
    localStorage.removeItem('docpilot_user');
    setToken(null);
    setUser(null);
    toast.success('Logged out');
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
