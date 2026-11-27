import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  apiSignin,
  apiSignup,
  apiGoogleAuth,
  apiGetMe,
  apiUpdateProfile,
} from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('brainspark_token') || null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('brainspark_token');
      if (storedToken) {
        try {
          const res = await apiGetMe();
          if (res.success && res.user) {
            setUser(res.user);
          } else {
            logout();
          }
        } catch (err) {
          console.warn('Session verification failed, logging out:', err.message);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const handleAuthSuccess = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('brainspark_token', newToken);
    if (userData?.uid) {
      localStorage.setItem('brainspark_uid', userData.uid);
    }
  };

  const login = async (email, password) => {
    const res = await apiSignin({ email, password });
    if (res.success && res.token) {
      handleAuthSuccess(res.token, res.user);
      return res;
    }
    throw new Error(res.error || 'Login failed');
  };

  const signup = async (userData) => {
    const res = await apiSignup(userData);
    if (res.success && res.token) {
      handleAuthSuccess(res.token, res.user);
      return res;
    }
    throw new Error(res.error || 'Signup failed');
  };

  const googleAuth = async (googleData) => {
    const res = await apiGoogleAuth(googleData);
    if (res.success && res.token) {
      handleAuthSuccess(res.token, res.user);
      return res;
    }
    throw new Error(res.error || 'Google login failed');
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('brainspark_token');
    localStorage.removeItem('brainspark_uid');
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const res = await apiGetMe();
      if (res.success && res.user) {
        setUser(res.user);
      }
    } catch (e) {
      console.error('Failed to refresh user:', e);
    }
  };

  const updateProfile = async (updates) => {
    const res = await apiUpdateProfile(updates);
    if (res.success && res.user) {
      setUser(res.user);
      return res.user;
    }
    throw new Error(res.error || 'Update profile failed');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        googleAuth,
        logout,
        refreshUser,
        updateProfile,
        isAuthenticated: Boolean(user && token),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
