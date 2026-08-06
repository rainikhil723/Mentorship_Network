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
    { icon: 'apartment', label: 'Company', value: user.company },
    { icon: 'school', label: 'College', value: user.college },
    { icon: 'workspace_premium', label: 'Experience', value: user.experience },
    { icon: 'location_on', label: 'Location', value: user.location },
    { icon: 'factory', label: 'Industry', value: user.industry },
    { icon: 'mail', label: 'Email', value: user.email },
  ].filter(d => d.value); // Only show non-empty details

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-fade-in"
      onClick={handleOverlayClick}
    >
      <div className="relative w-full max-w-lg bg-white/80 backdrop-blur-xl border border-white/80 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <button
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/60 hover:bg-white border border-white/80 text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-all cursor-pointer shadow-xs"
          onClick={onClose}
        >
          <span className="material-symbols-outlined text-lg">close</span>
        </button>

        {/* Header with gradient */}
        <div className="p-8 text-center bg-gradient-to-b from-primary/15 via-white/40 to-transparent relative border-b border-white/60">
          <div className="w-24 h-24 mx-auto mb-4 relative z-10">
            <UserAvatarSafe user={user} size="xl" />
          </div>
          <h2 className="font-headline-md text-xl font-bold text-on-surface mb-1">
            {user.name || 'User'}
          </h2>
          <span className="inline-block px-3.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-md text-xs font-semibold border border-primary-fixed-dim">
            {user.role || 'Member'}
          </span>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Bio */}
          {user.bio && (
            <div className="p-4 rounded-2xl bg-white/50 border border-white/70 text-sm text-on-surface-variant italic leading-relaxed">
              "{user.bio}"
            </div>
          )}

          {/* Details */}
          {details.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {details.map((detail, i) => (
                <div key={i} className="p-3 rounded-xl bg-white/40 border border-white/60 flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-xl">{detail.icon}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] text-on-surface-variant uppercase font-semibold tracking-wider">{detail.label}</p>
                    <p className="text-xs text-on-surface font-medium truncate">{detail.value}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Skills */}
          {user.skills && user.skills.length > 0 && (
            <div>
              <h4 className="font-label-md text-xs text-on-surface-variant uppercase tracking-wider mb-2.5 font-semibold">
                <span className="material-symbols-outlined text-primary text-xl">handyman</span> Skills
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {user.skills.map((skill, i) => (
                  <span
                    key={i}
                    className="text-xs px-3 py-1 rounded-full bg-white/60 border border-white/80 text-on-surface font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons (passed by parent) */}
          {actions && (
            <div className="pt-4 border-t border-white/60 flex items-center justify-end gap-3">
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserProfileModal;
