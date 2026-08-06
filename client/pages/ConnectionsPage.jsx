import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { UserAvatarSafe } from '../components/DashboardLayout';
import UserProfileModal from '../components/UserProfileModal';

function ConnectionsPage() {
  const { userData } = useContext(AuthContext);
  const navigate = useNavigate();
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Profile modal state
  const [modalUser, setModalUser] = useState(null);
  const [modalConnectionId, setModalConnectionId] = useState(null);

  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const connectionsRes = await API.get('/connections/my');
        setConnections(connectionsRes.data?.data || []);
      } catch (err) {
        setError('Failed to load connections.');
      } finally {
        setLoading(false);
      }
    };

    fetchConnections();
  }, []);

  const getOtherUser = (connection) => {
    if (userData?._id && connection.student?._id === userData._id) {
      return connection.mentor;
    }
    return connection.student;
  };

  const openProfile = (connection) => {
    const other = getOtherUser(connection);
    setModalUser(other);
    setModalConnectionId(connection._id);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-lg text-2xl font-bold text-on-background flex items-center gap-3">
            <span className="flex items-center gap-3"><span className="material-symbols-outlined text-3xl">handshake</span> My Connections</span>
            {connections.length > 0 && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-semibold border border-primary-fixed-dim">
                {connections.length} active
              </span>
            )}
          </h2>
          <p className="text-sm text-on-surface-variant mt-1">
            Your accepted mentorship connections — click a profile to view details or start a conversation
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-error-container/30 border border-error/30 text-error p-4 rounded-xl font-label-md">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card rounded-xl p-6 flex items-center gap-4 animate-pulse">
              <div className="w-14 h-14 rounded-full bg-white/60" />
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-white/60 rounded w-1/2" />
                <div className="h-3 bg-white/40 rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : connections.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-on-surface-variant">
          <span className="material-symbols-outlined text-5xl block mb-3 opacity-40">groups</span>
          <h3 className="font-headline-md text-lg font-semibold mb-1">No connections yet</h3>
          <p className="text-sm mb-6">Start exploring mentors to build your professional network!</p>
          <button
            className="inline-flex items-center gap-2 bg-primary text-white font-label-md py-3 px-6 rounded-full hover:bg-primary/90 transition-all shadow-md cursor-pointer"
            onClick={() => navigate('/explore')}
          >
            <span className="material-symbols-outlined text-base">search</span>
            Explore Mentors
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {connections.map((connection) => {
            const other = getOtherUser(connection);
            return (
              <div
                key={connection._id}
                className="glass-card bg-surface rounded-2xl p-6 flex flex-col items-center text-center gap-4 hover:shadow-lg transition-all duration-300"
              >
                <div
                  className="flex flex-col items-center gap-3 w-full cursor-pointer group"
                  onClick={() => openProfile(connection)}
                  title="View profile"
                >
                  <UserAvatarSafe user={other} size="xl" />
                  <div className="w-full">
                    <h4 className="font-headline-md text-lg font-bold text-on-surface group-hover:text-primary transition-colors truncate">
                      {other?.name || 'Connection'}
                    </h4>
                    <p className="text-sm font-semibold text-on-surface-variant truncate mt-1">
                      {other?.role}{other?.company ? ` at ${other.company}` : ''}
                    </p>
                    <p className="text-xs text-on-surface-variant/70 truncate mt-1">
                      {other?.email}
                    </p>
                  </div>
                </div>

                <button
                  className="w-full bg-[#475949] text-white hover:bg-[#364438] px-4 py-3 rounded-xl font-label-md text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer mt-2"
                  onClick={() => navigate(`/messages/${connection._id}`)}
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                  Open Chat
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ===== PROFILE MODAL ===== */}
      {modalUser && (
        <UserProfileModal
          user={modalUser}
          onClose={() => { setModalUser(null); setModalConnectionId(null); }}
          actions={
            <>
              <button
                className="bg-primary text-white px-5 py-2.5 rounded-xl font-label-md hover:bg-primary/90 transition-colors cursor-pointer flex items-center gap-2"
                onClick={() => {
                  navigate(`/messages/${modalConnectionId}`);
                  setModalUser(null);
                }}
              >
                <span className="material-symbols-outlined text-base">chat</span>
                Open Chat
              </button>
              <button
                className="bg-white/60 border border-white/80 px-5 py-2.5 rounded-xl font-label-md hover:bg-white/80 transition-colors cursor-pointer"
                onClick={() => { setModalUser(null); setModalConnectionId(null); }}
              >
                Close
              </button>
            </>
          }
        />
      )}
    </div>
  );
}

export default ConnectionsPage;
