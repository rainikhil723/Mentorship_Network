import React, { useContext, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';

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

const navItems = [
  { path: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { path: '/explore', icon: 'explore', label: 'Explore Mentors' },
  { path: '/connections', icon: 'groups', label: 'My Connections' },
  { path: '/messaging', icon: 'chat', label: 'Messaging' },
  { path: '/profile', icon: 'person', label: 'My Profile' },
];

function DashboardLayout({ children }) {
  const { userData, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        if (userData?.role === 'Alumni') {
          const requestsRes = await API.get('/connections/incoming');
          const pendingCount = (requestsRes.data.data || []).filter((req) => req.status === 'Pending').length;
          setNotifications([
            pendingCount > 0 ? `${pendingCount} new request${pendingCount > 1 ? 's' : ''} waiting` : 'No new requests',
            'Open connections to chat with accepted matches'
          ]);
        } else if (userData?.role === 'Student') {
          setNotifications(['You can browse mentors and send connection requests', 'Accepted matches will appear in your connections panel']);
        }
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
      }
    };
    if (userData) fetchNotifications();
  }, [userData]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="bg-transparent text-on-background font-body-md min-h-screen flex relative">
      {/* ===== MOBILE SIDEBAR OVERLAY ===== */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* ===== LEFT SIDEBAR ===== */}
      <nav className={`${isSidebarOpen ? 'flex' : 'hidden'} md:flex bg-background w-sidebar-width h-screen left-0 border-r border-outline-variant/40 flex-col py-unit fixed z-50`}>
        {/* Logo */}
        {/* Logo */}
        <div className="px-gutter  flex items-center justify-between md:justify-start  border-b border-outline-variant/30 ">
          {/* Wrapper ko shrink-0 diya taaki ye chota na ho */}
          <div className="flex items-center shrink-0">
            {/* Fix: Set exact height, prevent shrinking, and use object-contain */}
            <img
              src="/logo.png"
              alt="App Logo"
              className="h-14 w-auto object-contain scale-150 origin-left mb-5"
            />
          </div>

          {/* Mobile Close Button */}
          <button
            className="md:hidden text-on-surface-variant p-2 -mr-2 cursor-pointer shrink-0"
            onClick={() => setIsSidebarOpen(false)}
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>
        {/* Menu Label */}
        <div className="px-4 mb-4">
          <span className="text-caption font-caption text-on-surface-variant uppercase tracking-wider pl-4">Main Menu</span>
        </div>

        {/* Nav Items */}
        <div className="flex flex-col gap-1 px-4 flex-1">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 ${isActive
                  ? 'text-white bg-primary shadow-md scale-95'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/50 hover:scale-95'
                  }`}
              >
                <span
                  className="material-symbols-outlined"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                >{item.icon}</span>
                <span className={`font-label-md text-label-md ${isActive ? 'font-bold' : ''}`}>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Logout */}
        <div className="px-4 mt-auto pt-4 border-t border-outline-variant/30">
          <button
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-error hover:bg-error/10 transition-colors duration-200 cursor-pointer"
            onClick={handleLogout}
          >
            <span className="material-symbols-outlined">logout</span>
            <span className="font-label-md text-label-md">Logout</span>
          </button>
        </div>
      </nav>

      {/* ===== MAIN CONTENT AREA ===== */}
      <div className="flex-1 flex flex-col min-h-screen md:ml-sidebar-width bg-transparent w-full overflow-x-hidden">
        {/* ===== TOP BAR ===== */}
        <header className="bg-surface/90 backdrop-blur-xl sticky top-0 z-30 border-b border-outline-variant/50 shadow-sm flex items-center px-4 md:px-gutter py-4 h-20 shrink-0">
          {/* Mobile Hamburger */}
          <button
            className="md:hidden text-on-surface-variant hover:text-on-surface mr-4 cursor-pointer p-2 -ml-2"
            onClick={() => setIsSidebarOpen(true)}
          >
            <span className="material-symbols-outlined text-2xl">menu</span>
          </button>

          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-md relative group">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary-container transition-colors">search</span>
            <input
              type="text"
              className="w-full bg-surface-container/60 backdrop-blur-md border border-outline-variant/50 rounded-full py-2.5 pl-10 pr-4 text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container/50 transition-all text-sm"
              placeholder="Search mentors, skills, messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-4 md:gap-6 ml-auto">
            {/* Notification Dropdown */}
            <div
              className="relative cursor-pointer flex items-center justify-center"
              onBlur={() => setTimeout(() => setNotificationOpen(false), 200)}
              tabIndex={0}
            >
              <button
                className="text-on-surface-variant hover:text-primary transition-colors relative cursor-pointer p-1"
                title="Notifications"
                onClick={() => setNotificationOpen(!notificationOpen)}
              >
                <span className="material-symbols-outlined">notifications</span>
                <span className="absolute top-0 right-0 w-2 h-2 bg-error rounded-full border-2 border-surface"></span>
              </button>

              {notificationOpen && (
                <div className="absolute right-0 top-full mt-4 w-72 bg-surface backdrop-blur-xl rounded-2xl shadow-xl border border-outline-variant/40 py-3 z-50 text-left">
                  <div className="px-4 pb-3 border-b border-outline-variant/30 mb-2 flex justify-between items-center">
                    <h3 className="font-label-md font-bold text-on-surface">Notifications</h3>
                    {notifications.length > 0 && (
                      <span className="text-xs bg-error/10 text-error px-2 py-0.5 rounded-full font-bold">{notifications.length} updates</span>
                    )}
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {notifications.length > 0 ? notifications.map((note, idx) => (
                      <div key={idx} className="px-4 py-3 text-sm text-on-surface-variant hover:bg-surface-variant/50 cursor-pointer transition-colors" onClick={() => navigate('/dashboard')}>
                        <div className="flex items-start gap-3">
                          <span className="material-symbols-outlined text-primary text-xl mt-0.5">push_pin</span>
                          <p className="text-xs leading-relaxed font-medium">{note}</p>
                        </div>
                      </div>
                    )) : (
                      <div className="px-4 py-6 text-center text-sm text-on-surface-variant">
                        No new notifications
                      </div>
                    )}
                  </div>
                  <div className="mt-2 pt-2 border-t border-outline-variant/30">
                    <button
                      className="w-full text-center text-primary font-label-md text-sm py-2 hover:bg-primary/10 transition-colors cursor-pointer"
                      onClick={() => navigate('/dashboard')}
                    >
                      View All
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div
              className="flex items-center gap-3 pl-4 md:pl-6 border-l border-outline-variant/30 cursor-pointer group relative"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              onBlur={() => setTimeout(() => setDropdownOpen(false), 200)}
              tabIndex={0}
            >
              <div className="text-right hidden sm:block group-hover:opacity-80 transition-opacity">
                <p className="font-label-md text-label-md text-on-surface font-bold">{userData?.name || 'User'}</p>
                <p className="text-[11px] text-on-surface-variant capitalize">{userData?.role || 'Member'}</p>
              </div>
              <img
                src={getBestImage(userData)}
                alt={userData?.name || 'User'}
                className="w-10 h-10 rounded-full border border-outline-variant/50 object-cover"
                onError={(e) => { e.target.src = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"; }}
              />
              <span className="material-symbols-outlined text-on-surface-variant text-sm hidden md:block">expand_more</span>

              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-4 w-48 bg-surface backdrop-blur-xl rounded-2xl shadow-xl border border-outline-variant/40 py-2 z-50 text-left">
                  <button
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-on-surface hover:bg-surface-variant/50 transition-colors cursor-pointer"
                    onClick={() => navigate('/profile')}
                  >
                    <span className="material-symbols-outlined text-base">person</span> My Profile
                  </button>
                  <button
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-on-surface hover:bg-surface-variant/50 transition-colors cursor-pointer"
                    onClick={() => navigate('/connections')}
                  >
                    <span className="material-symbols-outlined text-base">groups</span> Connections
                  </button>
                  <div className="my-1 border-t border-outline-variant/30" />
                  <button
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-error hover:bg-error/10 transition-colors cursor-pointer"
                    onClick={handleLogout}
                  >
                    <span className="material-symbols-outlined text-base">logout</span> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ===== MAIN CONTENT ===== */}
        <div className="p-4 md:p-10 max-w-container-max w-full mx-auto space-y-12 pb-24 flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
