import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API from '../services/api'; 
import { UserAvatarSafe, isValidImage } from '../components/DashboardLayout';
import UserProfileModal from '../components/UserProfileModal';

function Dashboard() {
  const { userData } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [connections, setConnections] = useState([]);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [notifications, setNotifications] = useState([]);

  // Profile modal state
  const [modalUser, setModalUser] = useState(null);
  const [modalRequestId, setModalRequestId] = useState(null);
  const [modalRequestStatus, setModalRequestStatus] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch accepted connections count
        const connectionsRes = await API.get('/connections/my');
        setConnections(connectionsRes.data?.data || []);

        // Fetch incoming requests if user is Alumni
        if (userData?.role === 'Alumni') {
          const requestsRes = await API.get('/connections/incoming');
          setIncomingRequests(requestsRes.data.data || []);
          const pendingCount = (requestsRes.data.data || []).filter((req) => req.status === 'Pending').length;
          setNotifications([
            pendingCount > 0 ? `${pendingCount} new request${pendingCount > 1 ? 's' : ''} waiting` : 'No new requests',
            'Open connections to chat with accepted matches'
          ]);
        } else {
          setIncomingRequests([]);
          setNotifications(['You can browse mentors and send connection requests', 'Accepted matches will appear in your connections panel']);
        }
      } catch (err) {
        console.error("Dashboard data fetch error:", err);
        setError('Failed to load data.');
      }
    };

    if (userData) fetchData();
  }, [userData]);

  const handleRequestAction = async (requestId, status) => {
    try {
      const res = await API.put('/connections/update', { requestId, status });
      setActionMessage(res.data.message || `Request ${status} successfully!`);
      setIncomingRequests((prev) =>
        prev.map((request) =>
          request._id === requestId ? { ...request, status } : request
        )
      );
      // Close modal after action
      setModalUser(null);
      setModalRequestId(null);
      setModalRequestStatus(null);
    } catch (err) {
      setActionMessage(err.response?.data?.message || 'Failed to update request.');
    }
  };

  const openRequestProfile = (request) => {
    setModalUser(request.student);
    setModalRequestId(request._id);
    setModalRequestStatus(request.status);
  };

  const pendingRequests = incomingRequests.filter(r => r.status === 'Pending');

  return (
    <div>
      {error && <p style={{ color: 'var(--color-danger)', marginBottom: '16px' }}>{error}</p>}
      {actionMessage && (
        <div style={{ 
          padding: '12px 18px', 
          background: 'var(--color-primary-glow)', 
          color: 'var(--color-primary)', 
          borderRadius: 'var(--radius-md)', 
          marginBottom: '16px',
          fontSize: '0.875rem',
          fontWeight: '500'
        }}>
          {actionMessage}
        </div>
      )}

      {/* ===== WELCOME BANNER ===== */}
      <div className="dashboard-welcome animate-fade-in-up">
        {userData?.profilePicture && isValidImage(userData.profilePicture) && (
          <div className="blur-bg" style={{ backgroundImage: `url(${userData.profilePicture})` }} />
        )}
        <div className="blur-overlay" />
        <UserAvatarSafe user={userData} size="xl" />
        <div className="welcome-text">
          <h1>Welcome back, {userData?.name?.split(' ')[0] || 'User'}! 👋</h1>
          <p>{userData?.bio || `${userData?.role || 'Member'} on the Mentorship Network`}</p>
        </div>
      </div>

      {/* ===== STATS GRID ===== */}
      <div className="stats-grid">
        <div className="stat-card animate-fade-in-up delay-1">
          <div className="stat-icon primary">🤝</div>
          <div>
            <div className="stat-value">{connections.length}</div>
            <div className="stat-label">Active Connections</div>
          </div>
        </div>
        <div className="stat-card animate-fade-in-up delay-2">
          <div className="stat-icon warning">⏳</div>
          <div>
            <div className="stat-value">{pendingRequests.length}</div>
            <div className="stat-label">Pending Requests</div>
          </div>
        </div>
        <div className="stat-card animate-fade-in-up delay-3">
          <div className="stat-icon success">💬</div>
          <div>
            <div className="stat-value">{connections.length}</div>
            <div className="stat-label">Conversations</div>
          </div>
        </div>
        <div className="stat-card animate-fade-in-up delay-4">
          <div className="stat-icon accent">🎯</div>
          <div>
            <div className="stat-value">{userData?.skills?.length || 0}</div>
            <div className="stat-label">Skills Listed</div>
          </div>
        </div>
      </div>

      {/* ===== QUICK ACTIONS ===== */}
      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h3>⚡ Quick Actions</h3>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => navigate('/explore')}>
            🔍 Explore Mentors
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/connections')}>
            🤝 My Connections
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/messaging')}>
            💬 Messages
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/profile')}>
            👤 Edit Profile
          </button>
        </div>
      </div>

      {/* ===== NOTIFICATIONS ===== */}
      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h3>🔔 Notifications</h3>
        </div>
        <div className="notification-list">
          {notifications.map((item, index) => (
            <div className="notification-item" key={index}>
              <span className="notification-icon">📌</span>
              <span className="notification-text">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ===== INCOMING REQUESTS (Alumni Only) ===== */}
      {userData?.role === 'Alumni' && (
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h3>📥 Incoming Requests</h3>
            {pendingRequests.length > 0 && (
              <span className="pill pill-warning">{pendingRequests.length} pending</span>
            )}
          </div>
          
          {incomingRequests.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px' }}>
              <div className="empty-state-icon">📭</div>
              <h3>No incoming requests yet</h3>
              <p>When students send connection requests, they'll appear here.</p>
            </div>
          ) : (
            incomingRequests.map((request) => (
              <div 
                className="request-card" 
                key={request._id}
              >
                {/* Clickable area — opens profile modal */}
                <div 
                  style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, cursor: 'pointer', minWidth: 0 }}
                  onClick={() => openRequestProfile(request)}
                  title="View student's profile before deciding"
                >
                  <UserAvatarSafe user={request.student} size="lg" />
                  <div className="request-info">
                    <div className="name" style={{ transition: 'color 0.15s ease' }}>
                      {request.student?.name || 'Student'}
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 400, marginLeft: '8px' }}>
                        — click to view profile
                      </span>
                    </div>
                    <div className="message">{request.message || 'No message provided.'}</div>
                    <span className={`pill ${request.status === 'Pending' ? 'pill-warning' : request.status === 'Accepted' ? 'pill-success' : 'pill-danger'}`} style={{ marginTop: '6px' }}>
                      {request.status}
                    </span>
                  </div>
                </div>
                {request.status === 'Pending' && (
                  <div className="request-actions">
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => handleRequestAction(request._id, 'Accepted')}
                    >
                      ✓ Accept
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleRequestAction(request._id, 'Rejected')}
                    >
                      ✗ Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* ===== PROFILE MODAL ===== */}
      {modalUser && (
        <UserProfileModal
          user={modalUser}
          onClose={() => { setModalUser(null); setModalRequestId(null); setModalRequestStatus(null); }}
          actions={
            modalRequestStatus === 'Pending' ? (
              <>
                <button 
                  className="btn btn-success" 
                  onClick={() => handleRequestAction(modalRequestId, 'Accepted')}
                >
                  ✓ Accept Request
                </button>
                <button 
                  className="btn btn-danger" 
                  onClick={() => handleRequestAction(modalRequestId, 'Rejected')}
                >
                  ✗ Reject
                </button>
              </>
            ) : (
              <button className="btn btn-secondary" onClick={() => { setModalUser(null); setModalRequestId(null); }}>
                Close
              </button>
            )
          }
        />
      )}
    </div>
  );
}

export default Dashboard;