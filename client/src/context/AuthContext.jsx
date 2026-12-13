import { createContext, useContext, useEffect, useState } from 'react';
import { getMe, loginUser, registerUser } from '../services/api';

const AuthContext = createContext(null);

const getAuthData = (response) => {
  const data = response.data?.data ?? response.data;
  return {
    token: data?.token,
    user: data?.user,
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');

    if (!storedToken) {
      setLoading(false);
      return;
    }

    setToken(storedToken);
    getMe()
      .then((response) => {
        const data = response.data?.data ?? response.data;
        setUser(data?.user ?? null);
      })
      .catch(() => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = async (credentials) => {
    const response = await loginUser(credentials);
    const auth = getAuthData(response);
    localStorage.setItem('token', auth.token);
    setToken(auth.token);
    setUser(auth.user);
    return response;
  };

  const register = async (userData) => {
    const response = await registerUser(userData);
    const auth = getAuthData(response);
    localStorage.setItem('token', auth.token);
    setToken(auth.token);
    setUser(auth.user);
    return response;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
