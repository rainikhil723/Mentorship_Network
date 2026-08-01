import React from 'react';
import { UserAvatarSafe, isValidImage } from './DashboardLayout';

/**
 * Reusable User Profile Modal
 * 
 * Props:
 * - user: The user object to display
 * - onClose: Function to close the modal
 * - actions: Optional JSX for action buttons (Connect, Accept/Reject, Chat, etc.)
 */
function UserProfileModal({ user, onClose, actions }) {
  if (!user) return null;

  // Close on overlay click (not content click)
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Close on Escape key
  React.useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const details = [
    { icon: '🏢', label: 'Company', value: user.company },
    { icon: '🎓', label: 'College', value: user.college },
    { icon: '⭐', label: 'Experience', value: user.experience },
    { icon: '📍', label: 'Location', value: user.location },
    { icon: '🏭', label: 'Industry', value: user.industry },
    { icon: '📧', label: 'Email', value: user.email },
  ].filter(d => d.value); // Only show non-empty details

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>✕</button>

        {/* Header with gradient */}
        <div className="modal-profile-header">
          {user?.profilePicture && isValidImage(user.profilePicture) && (
            <div className="blur-bg" style={{ backgroundImage: `url(${user.profilePicture})` }} />
          )}
          <div className="blur-overlay" />
          <UserAvatarSafe user={user} size="xl" />
          <h2>{user.name || 'User'}</h2>
          <span className="role-badge">{user.role || 'Member'}</span>
        </div>

        {/* Body */}
        <div className="modal-profile-body">
          {/* Bio */}
          {user.bio && (
            <div className="modal-profile-bio">
              {user.bio}
            </div>
          )}

          {/* Details */}
          {details.length > 0 && (
            <div className="modal-profile-details">
              {details.map((detail, i) => (
                <div className="modal-detail-row" key={i}>
                  <div className="detail-icon">{detail.icon}</div>
                  <div>
                    <div className="detail-label">{detail.label}</div>
                    <div className="detail-value">{detail.value}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Skills */}
          {user.skills && user.skills.length > 0 && (
            <div className="modal-profile-skills">
              <h4>🛠️ Skills</h4>
              <div className="pills-wrap">
                {user.skills.map((skill, i) => (
                  <span key={i} className="pill">{skill}</span>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons (passed by parent) */}
          {actions && (
            <div className="modal-actions">
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserProfileModal;
