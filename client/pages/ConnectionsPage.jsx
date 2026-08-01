import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

function ConnectionsPage() {
  const [connections, setConnections] = useState([]);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const [profileRes, connectionsRes] = await Promise.all([
          API.get('/auth/profile'),
          API.get('/connections/my')
        ]);
        setUserData(profileRes.data?.user || null);
        setConnections(connectionsRes.data?.data || []);
      } catch (err) {
        setError('Failed to load connections.');
      } finally {
        setLoading(false);
      }
    };

    fetchConnections();
  }, []);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px' }}>
      <h2>My Connections</h2>
      <p>Accepted mentorship links appear here.</p>
      <Link to="/dashboard" style={{ color: '#007bff' }}>Back to dashboard</Link>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading ? <p>Loading...</p> : null}

      <div style={{ marginTop: '20px', display: 'grid', gap: '12px' }}>
        {connections.length === 0 ? (
          <p>No accepted connections yet.</p>
        ) : (
          connections.map((connection) => {
            const otherUser = userData?._id && connection.student?._id === userData._id
              ? connection.mentor
              : connection.student;
            const otherName = otherUser?.name || 'Connection';
            return (
              <div key={connection._id} style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '12px' }}>
                <strong>{otherName}</strong>
                <p>{connection.status}</p>
                <Link to={`/messages/${connection._id}`} style={{ color: '#007bff' }}>Open chat</Link>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default ConnectionsPage;
