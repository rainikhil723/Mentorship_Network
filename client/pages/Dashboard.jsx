import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API from '../services/api'; 

function Dashboard() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [userData, setUserData] = useState(null);
  const [alumniList, setAlumniList] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [selectedRole, setSelectedRole] = useState('Alumni');
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Apni Profile Fetch Karo
        const profileRes = await API.get('/auth/profile');
        setUserData(profileRes.data?.user || null);

        // 2. Selected role ki list fetch karo
        const alumniRes = await API.get('/users/alumni', {
          params: { role: selectedRole }
        });
        setAlumniList(alumniRes.data.data || []);

        // 3. Incoming requests fetch karo agar current user alumni hai
        if (profileRes.data?.user?.role === 'Alumni') {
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

    fetchData();
  }, [selectedRole]); 

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleConnect = async (mentorId) => {
    try {
      const res = await API.post('/connections/request', { mentorId });
      setActionMessage(res.data.message || 'Request sent successfully!');
    } catch (err) {
      setActionMessage(err.response?.data?.message || 'Failed to send request.');
    }
  };

  const handleRequestAction = async (requestId, status) => {
    try {
      const res = await API.put('/connections/update', { requestId, status });
      setActionMessage(res.data.message || `Request ${status} successfully!`);
      setIncomingRequests((prev) =>
        prev.map((request) =>
          request._id === requestId ? { ...request, status } : request
        )
      );
    } catch (err) {
      setActionMessage(err.response?.data?.message || 'Failed to update request.');
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>
      
      {/* --- HEADER SECTION --- */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Dashboard 🎉</h2>
        <button 
          onClick={handleLogout} 
          style={{ padding: '8px 16px', backgroundColor: '#ff4d4d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
        >
          Logout
        </button>
      </div>
      <hr />

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {actionMessage && <p style={{ color: '#007bff' }}>{actionMessage}</p>}

      {/* --- PROFILE SECTION --- */}
      {!userData && !error ? (
        <p>Loading...</p>
      ) : userData ? (
        <div style={{ backgroundColor: '#f4f4f4', padding: '15px', borderRadius: '8px', marginBottom: '30px' }}>
          <h3>Welcome, {userData.name}!</h3>
          <p><strong>Role:</strong> {userData.role}</p>
          <p><strong>Email:</strong> {userData.email}</p>
        </div>
      ) : null}

      {/* --- ROLE TOGGLE SECTION --- */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
        <button
          onClick={() => navigate('/connections')}
          style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #28a745', backgroundColor: 'white', color: '#28a745', cursor: 'pointer' }}
        >
          My Connections
        </button>
        <button
          onClick={() => navigate('/connections')}
          style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #6c757d', backgroundColor: 'white', color: '#6c757d', cursor: 'pointer' }}
        >
          Conversations
        </button>
        <button
          onClick={() => setSelectedRole('Student')}
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #007bff',
            backgroundColor: selectedRole === 'Student' ? '#007bff' : 'white',
            color: selectedRole === 'Student' ? 'white' : '#007bff',
            cursor: 'pointer'
          }}
        >
          Students
        </button>
        <button
          onClick={() => setSelectedRole('Alumni')}
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #007bff',
            backgroundColor: selectedRole === 'Alumni' ? '#007bff' : 'white',
            color: selectedRole === 'Alumni' ? 'white' : '#007bff',
            cursor: 'pointer'
          }}
        >
          Alumni
        </button>
      </div>

      <h3>{selectedRole === 'Student' ? 'Available Students' : 'Available Mentors (Alumni)'} 🎓</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px', marginTop: '15px' }}>
        
        {alumniList.length === 0 ? (
          <p>No {selectedRole === 'Student' ? 'students' : 'alumni'} found in the network yet.</p>
        ) : (
          alumniList.map((alumni) => (
            <div key={alumni._id} style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <h4 style={{ margin: '0 0 10px 0' }}>{alumni.name}</h4>
              <p style={{ margin: '5px 0' }}>🏢 {alumni.company || 'Company Not Provided'}</p>
              <p style={{ margin: '5px 0' }}>⭐ {alumni.experience || 'Experience Not Provided'}</p>
              <button
                onClick={() => handleConnect(alumni._id)}
                style={{ marginTop: '10px', padding: '5px 10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', width: '100%' }}
              >
                Connect
              </button>
            </div>
          ))
        )}

      </div>

      <div style={{ marginTop: '25px', backgroundColor: '#f8f9fa', padding: '12px', borderRadius: '8px' }}>
        <h3>Notifications</h3>
        <ul>
          {notifications.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>

      {userData?.role === 'Alumni' && (
        <div style={{ marginTop: '30px' }}>
          <h3>Incoming Requests</h3>
          {incomingRequests.length === 0 ? (
            <p>No incoming requests yet.</p>
          ) : (
            incomingRequests.map((request) => (
              <div key={request._id} style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '6px', marginBottom: '10px' }}>
                <strong>{request.student?.name || 'Student'}</strong>
                <p>{request.message || 'No message provided.'}</p>
                <p>Status: {request.status}</p>
                {request.status === 'Pending' && (
                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button
                      onClick={() => handleRequestAction(request._id, 'Accepted')}
                      style={{ padding: '6px 10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleRequestAction(request._id, 'Rejected')}
                      style={{ padding: '6px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
}

export default Dashboard;