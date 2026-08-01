import React, { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

// Helper: Get the best available profile image, or a default placeholder
export function getBestImage(user) {
  const defaultImage = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
  
  // Prefer profileImage if it's set and not the default
  if (user?.profileImage && !user.profileImage.includes('blank-profile-picture')) {
    return user.profileImage;
  }
  // Then try profilePicture if it's set and not the default
  if (user?.profilePicture && !user.profilePicture.includes('blank-profile-picture')) {
    return user.profilePicture;
  }
  
  // If neither is a custom image, return the default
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

const navItems = [
  { path: '/dashboard', icon: '📊', label: 'Dashboard' },
  { path: '/explore', icon: '🔍', label: 'Explore Mentors' },
  { path: '/connections', icon: '🤝', label: 'My Connections' },
  { path: '/messaging', icon: '💬', label: 'Messaging' },
  { path: '/profile', icon: '👤', label: 'My Profile' },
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

  const pendingCount = 0; // Will be populated by Dashboard page

  return (
    <div className="layout">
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
            <span className="nav-icon">🚪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* ===== TOP BAR ===== */}
      <header className="topbar">
        <div className="topbar-search">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search mentors, skills, messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="topbar-actions">
          <button className="topbar-icon-btn" title="Notifications" onClick={() => navigate('/dashboard')}>
            🔔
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
            <span className="topbar-dropdown-arrow">{dropdownOpen ? '▲' : '▼'}</span>

            {dropdownOpen && (
              <div className="profile-dropdown">
                <button className="profile-dropdown-item" onClick={() => navigate('/profile')}>
                  <span>👤</span> My Profile
                </button>
                <button className="profile-dropdown-item" onClick={() => navigate('/connections')}>
                  <span>🤝</span> Connections
                </button>
                <div className="profile-dropdown-divider" />
                <button className="profile-dropdown-item danger" onClick={handleLogout}>
                  <span>🚪</span> Logout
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
