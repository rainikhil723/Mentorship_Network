import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    
    // Direct check: Agar token hai, iska matlab user logged in hai
    const token = localStorage.getItem('token'); 

    const handleLogout = () => {
        localStorage.removeItem('token'); // Token delete karein
        navigate('/login');
        window.location.reload(); // App ko refresh kar dein taaki state clean ho jaye
    };

    return (
        <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 30px', background: '#333', color: '#fff' }}>
            <h2 style={{ margin: 0 }}>Mentorship Network</h2>
            
            {token ? (
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Dashboard</Link>
                    
                    <Link to="/profile" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>My Profile & AI</Link>
                    
                    <button onClick={handleLogout} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}>
                        Logout
                    </button>
                </div>
            ) : (
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <Link to="/login" style={{ color: 'white', textDecoration: 'none' }}>Login</Link>
                    <Link to="/register" style={{ color: 'white', textDecoration: 'none' }}>Register</Link>
                </div>
            )}
        </nav>
    );
};

export default Navbar;