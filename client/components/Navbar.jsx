import React from 'react';
import { Link } from 'react-router-dom';

// Legacy Navbar — only shown on unauthenticated pages (Login/Register)
// For authenticated pages, DashboardLayout provides the sidebar + topbar
const Navbar = () => {
    return null; // Sidebar + Topbar in DashboardLayout handle all navigation
};

export default Navbar;