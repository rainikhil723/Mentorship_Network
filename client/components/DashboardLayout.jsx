import React, { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import MeshGradientBg from './MeshGradientBg';

// Helper: Get the best available profile image, or a default placeholder
export function getBestImage(user) {
  const defaultImage = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
  
  if (user?.profileImage && !user.profileImage.includes('blank-profile-picture')) {
    return user.profileImage;
  }
  if (user?.profilePicture && !user.profilePicture.includes('blank-profile-picture')) {
    return user.profilePicture;
  }
  
  return defaultImage;
}

// Helper: Used by other components to check if we should apply the blur effect
export function isValidImage(url) {
  if (!url) return false;
  if (url.includes('blank-profile-picture')) return false;
  return true;
}

// Avatar component used throughout the app
export function UserAvatar({ user, size = '' }) {
  const sizeClass = size ? `avatar-${size}` : '';
  const imgUrl = getBestImage(user);

  return (
    <img
      src={imgUrl}
      alt={user?.name || 'User'}
      className={`avatar ${sizeClass}`}
      onError={(e) => { e.target.src = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"; }}
    />
  );
}

// Safe Avatar
export function UserAvatarSafe({ user, size = '' }) {
  const sizeClass = size ? `avatar-${size}` : '';
  const imgUrl = getBestImage(user);

  return (
    <div style={{ position: 'relative', display: 'inline-flex' }}>
      <img
        src={imgUrl}
        alt={user?.name || 'User'}
        className={`avatar ${sizeClass}`}
        onError={(e) => {
          e.target.src = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
        }}
      />
    </div>
  );
}

/* ===== SVG Icons ===== */
const Icons = {
  dashboard: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
      <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
    </svg>
  ),
  explore: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
    </svg>
  ),
  connections: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  messaging: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  ),
  profile: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  logout: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  search: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  bell: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  ),
  chevronDown: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  ),
};

const navItems = [
  { path: '/dashboard', icon: Icons.dashboard, label: 'Dashboard' },
  { path: '/explore', icon: Icons.explore, label: 'Explore Mentors' },
  { path: '/connections', icon: Icons.connections, label: 'My Connections' },
  { path: '/messaging', icon: Icons.messaging, label: 'Messaging' },
  { path: '/profile', icon: Icons.profile, label: 'My Profile' },
];

function DashboardLayout({ children }) {
  const { userData, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const pendingCount = 0;

  return (
    <div className="layout">
      <MeshGradientBg />

      {/* ===== LEFT SIDEBAR ===== */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎓</div>
          <h2>MentorNet</h2>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-nav-section">Main Menu</div>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-nav-item ${location.pathname.startsWith(item.path) ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-nav-item" onClick={handleLogout}>
            <span className="nav-icon">{Icons.logout}</span>
            Logout
          </button>
        </div>
      </aside>

      {/* ===== TOP BAR ===== */}
      <header className="topbar">
        <div className="topbar-search">
          <span className="search-icon">{Icons.search}</span>
          <input
            type="text"
            placeholder="Search mentors, skills, messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="topbar-actions">
          <button className="topbar-icon-btn" title="Notifications" onClick={() => navigate('/dashboard')}>
            {Icons.bell}
            {pendingCount > 0 && <span className="badge">{pendingCount}</span>}
          </button>

          <div className="topbar-divider" />

          <div
            className="topbar-profile"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            onBlur={() => setTimeout(() => setDropdownOpen(false), 200)}
            tabIndex={0}
          >
            <div className="topbar-profile-info">
              <div className="name">{userData?.name || 'User'}</div>
              <div className="role">{userData?.role || 'Member'}</div>
            </div>
            <UserAvatarSafe user={userData} size="md" />
            <span className="topbar-dropdown-arrow" style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0)' }}>
              {Icons.chevronDown}
            </span>

            {dropdownOpen && (
              <div className="profile-dropdown">
                <button className="profile-dropdown-item" onClick={() => navigate('/profile')}>
                  <span>{Icons.profile}</span> My Profile
                </button>
                <button className="profile-dropdown-item" onClick={() => navigate('/connections')}>
                  <span>{Icons.connections}</span> Connections
                </button>
                <div className="profile-dropdown-divider" />
                <button className="profile-dropdown-item danger" onClick={handleLogout}>
                  <span>{Icons.logout}</span> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ===== MAIN CONTENT ===== */}
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;
