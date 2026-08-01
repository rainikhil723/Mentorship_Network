import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
  const [userData, setUserData] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Fetch user profile whenever login state changes
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!isLoggedIn) {
        setUserData(null);
        setLoadingUser(false);
        return;
      }
      try {
        const res = await API.get('/auth/profile');
        setUserData(res.data?.user || null);
      } catch (err) {
        console.error('Failed to fetch user profile:', err);
        // If token is invalid, log out
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          setIsLoggedIn(false);
          setUserData(null);
        }
      } finally {
        setLoadingUser(false);
      }
    };

    fetchUserProfile();
  }, [isLoggedIn]);

  const logout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setUserData(null);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, setIsLoggedIn, logout, userData, setUserData, loadingUser }}>
      {children}
    </AuthContext.Provider>
  );
};