import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import ConnectionsPage from '../pages/ConnectionsPage';
import MessagesPage from '../pages/MessagesPage';
import { AuthProvider } from '../context/AuthContext'; 
import ProtectedRoute from '../components/ProtectedRoute';

function App() {
  return (
    <AuthProvider> 
      <BrowserRouter>
        <div style={{ padding: '10px', fontFamily: 'sans-serif' }}>
          <h1>Mentorship Network 🚀</h1>
          <hr />
          
          <Routes>
            <Route path="/" element={<h2>Welcome Home! Go to /login or /register</h2>} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/connections" 
              element={
                <ProtectedRoute>
                  <ConnectionsPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/messages/:connectionId" 
              element={
                <ProtectedRoute>
                  <MessagesPage />
                </ProtectedRoute>
              } 
            />
          </Routes>
          
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;