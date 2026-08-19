import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState({
    id: 'demo_user',
    email: 'demo@guardianai.secure',
    full_name: 'Hackathon Demo Responder',
    phone: '+1 (555) 019-2026',
    is_demo: true,
  });
  const [token, setToken] = useState(localStorage.getItem('guardian_token') || '');
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    try {
      const data = await api.getHealth();
      setSystemHealth(data);
    } catch (err) {
      console.warn('Backend offline or health check failed:', err);
      setSystemHealth({
        status: 'OFFLINE',
        ai_engine: { mode: 'Guardian Fallback (Demo)' },
        database: { type: 'Local Storage' },
      });
    }
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 30000);
    setLoading(false);
    return () => clearInterval(interval);
  }, []);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    localStorage.setItem('guardian_token', res.access_token);
    setToken(res.access_token);
    setUser(res.user);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('guardian_token');
    setToken('');
    setUser({
      id: 'demo_user',
      email: 'demo@guardianai.secure',
      full_name: 'Hackathon Demo Responder',
      is_demo: true,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        systemHealth,
        refreshHealth: fetchHealth,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
