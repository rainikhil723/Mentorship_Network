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
    <div>
      <div className="dashboard-section-header" style={{ marginBottom: '24px' }}>
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            🤝 My Connections
            {connections.length > 0 && (
              <span className="pill pill-success">{connections.length} active</span>
            )}
          </h2>
          <p style={{ fontSize: '0.9rem', marginTop: '4px' }}>
            Your accepted mentorship connections — click a name to view profile
          </p>
        </div>
      </div>

      {error && <p style={{ color: 'var(--color-danger)', marginBottom: '16px' }}>{error}</p>}

      {loading ? (
        <div className="connections-grid">
          {[1, 2, 3].map(i => (
            <div key={i} className="connection-card" style={{ opacity: 0.5 }}>
              <div className="skeleton" style={{ width: '50px', height: '50px', borderRadius: '50%' }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton" style={{ width: '60%', height: '14px', marginBottom: '8px' }} />
                <div className="skeleton" style={{ width: '40%', height: '10px' }} />
              </div>
            </div>
          ))}
        </div>
      ) : connections.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🤝</div>
          <h3>No connections yet</h3>
          <p style={{ marginBottom: '20px' }}>Start exploring mentors to build your network!</p>
          <button className="btn btn-primary" onClick={() => navigate('/explore')}>
            🔍 Explore Mentors
          </button>
        </div>
      ) : (
        <div className="connections-grid">
          {connections.map((connection) => {
            const other = getOtherUser(connection);
            return (
              <div key={connection._id} className="connection-card">
                {/* Clickable area — opens profile modal */}
                <div 
                  style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, cursor: 'pointer', minWidth: 0 }}
                  onClick={() => openProfile(connection)}
                  title="View profile"
                >
                  <UserAvatarSafe user={other} size="lg" />
                  <div className="connection-card-info">
                    <div className="name" style={{ transition: 'color 0.15s ease' }}>{other?.name || 'Connection'}</div>
                    <div className="detail">{other?.role}{other?.company ? ` • ${other.company}` : ''}</div>
                    <div className="detail">{other?.email}</div>
                  </div>
                </div>
                <button 
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate(`/messages/${connection._id}`)}
                >
                  💬 Chat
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
                className="btn btn-primary" 
                onClick={() => {
                  navigate(`/messages/${modalConnectionId}`);
                  setModalUser(null);
                }}
              >
                💬 Open Chat
              </button>
              <button className="btn btn-secondary" onClick={() => { setModalUser(null); setModalConnectionId(null); }}>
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
