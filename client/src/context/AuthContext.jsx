import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔥 CHECK LOGIN ON REFRESH
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');

      // No token = not logged in
      if (!token) {
        setLoading(false);
        return;
      }

      // 🔴 VERIFY TOKEN
      const response = await authApi.verifyToken();

      // 🔥 VERY IMPORTANT FIX HERE
      // backend returns { user: {...} }
      setUser(response.user);

    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 LOGIN
  const login = async (email, password) => {
    try {
      setError(null);

      const response = await authApi.login(email, password);

      // SAVE TOKEN
      localStorage.setItem('token', response.token);

      // SET USER
      setUser(response.user);

      return { success: true };

    } catch (error) {
      const errorMessage = error.message || 'Login failed. Please try again.';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // 🔹 SIGNUP
  const signup = async (username, email, password) => {
    try {
      setError(null);

      const response = await authApi.register(username, email, password);

      localStorage.setItem('token', response.token);
      setUser(response.user);

      return { success: true };

    } catch (error) {
      const errorMessage = error.message || 'Signup failed. Please try again.';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // 🔹 LOGOUT
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setError(null);
  };

  const value = {
    user,
    loading,
    error,
    login,
    signup,
    logout,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
