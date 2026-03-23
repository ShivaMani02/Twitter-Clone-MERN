/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

// Create a context
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUserLoggedIn = async () => {
      try {
        const res = await axios.get('/api/auth/me');
        setUser(res.data);
      } catch (err) {
        // Not logged in or error
        console.error(err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    
    checkUserLoggedIn();
  }, []);

  const login = async (email, password) => {
    const res = await axios.post('/api/auth/login', { email, password });
    setUser(res.data);
  };

  const register = async (name, username, email, password) => {
    const res = await axios.post('/api/auth/register', {
      name,
      username,
      email,
      password,
    });
    return res.data;
  };

  const verifyOtp = async (email, otp) => {
    const res = await axios.post('/api/auth/verify-otp', { email, otp });
    setUser(res.data);
  };

  const logout = async () => {
    await axios.post('/api/auth/logout');
    setUser(null);
  };

  const updateProfile = async (formData) => {
    const res = await axios.put('/api/users/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setUser((prev) => ({ ...prev, ...res.data }));
    return res.data;
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, verifyOtp, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
