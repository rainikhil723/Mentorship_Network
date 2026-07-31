import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

function ProtectedRoute({ children }) {
  // Context se check kar rahe hain ki user logged in hai ya nahi
  const { isLoggedIn } = useContext(AuthContext);

  // Agar user logged in NAHI hai, toh usko wapas Login par bhej do
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  // Agar logged in hai, toh jo page wo dekhna chahta tha (jaise Dashboard) wo dikha do
  return children;
}

export default ProtectedRoute;