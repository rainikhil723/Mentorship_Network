import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import ExploreMentors from '../pages/ExploreMentors';
import ConnectionsPage from '../pages/ConnectionsPage';
import MessagesPage from '../pages/MessagesPage';
import Profile from '../pages/Profile'; 
import DashboardLayout from '../components/DashboardLayout';
import { AuthProvider } from '../context/AuthContext'; 
import ProtectedRoute from '../components/ProtectedRoute';

function App() {
  return (
    <AuthProvider> 
      <BrowserRouter>
        <Routes>
          {/* Public Routes — No sidebar/topbar */}
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected Routes — Wrapped in DashboardLayout */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Dashboard />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/explore" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ExploreMentors />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Profile />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/connections" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ConnectionsPage />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          {/* Messaging — conversation list view */}
          <Route 
            path="/messaging" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MessagesPage />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          {/* Messaging — direct link to a specific conversation */}
          <Route 
            path="/messages/:connectionId" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MessagesPage />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;