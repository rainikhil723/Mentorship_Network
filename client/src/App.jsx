import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';

function App() {
  return (
    <BrowserRouter>
      <div>
        <h1>Mentorship Network 🚀</h1>
        <hr />
        
        {/* Yahan humare alag-alag pages load honge */}
        <Routes>
          <Route path="/" element={<h2>Welcome Home! Go to /login</h2>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
        
      </div>
    </BrowserRouter>
  );
}

export default App;