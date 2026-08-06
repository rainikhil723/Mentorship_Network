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
        const connectionsRes = await API.get('/connections/my');
        setConnections(connectionsRes.data?.data || []);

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
    <div className="space-y-12">
      {error && (
        <div className="bg-error-container/30 border border-error/30 text-error p-4 rounded-xl font-label-md">
          {error}
        </div>
      )}
      {actionMessage && (
        <div className="bg-primary-container/30 border border-primary/30 text-primary p-4 rounded-xl font-label-md">
          {actionMessage}
        </div>
      )}

      {/* ===== WELCOME BANNER ===== */}
      <section className="relative rounded-3xl overflow-hidden heavy-glass-card p-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row gap-10 items-start md:items-center">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white/80 shadow-xl shrink-0 relative">
            <img
              src={userData?.profileImage || userData?.profilePicture || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"}
              alt={userData?.name || 'User'}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"; }}
            />
          </div>
          <div className="flex-1">
            <h1 className="font-headline-lg text-[32px] text-on-background mb-4 flex items-center gap-3">
              Welcome back, {userData?.name?.split(' ')[0] || 'User'}! <span className="material-symbols-outlined text-[36px] text-tertiary">waving_hand</span>
            </h1>
            <p className="font-body-md text-on-surface-variant max-w-4xl leading-relaxed text-lg">
              {userData?.bio || `${userData?.role || 'Member'} on the Mentorship Network. Connect, share knowledge, and grow together.`}
            </p>
          </div>
        </div>
      </section>

      {/* ===== METRICS GRID ===== */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="heavy-glass-card rounded-2xl p-8 flex items-center gap-6 transition-all duration-300 hover:-translate-y-1 hover:bg-white/30">
          <div className="w-14 h-14 rounded-2xl bg-white/60 backdrop-blur-sm flex items-center justify-center text-primary shadow-sm border border-white/80">
            <span className="material-symbols-outlined text-[28px]">handshake</span>
          </div>
          <div>
            <div className="font-display-lg text-[40px] font-bold leading-tight mb-1 text-on-background">{connections.length}</div>
            <div className="font-label-md text-on-surface-variant uppercase tracking-widest text-xs">Active Connections</div>
          </div>
        </div>

        <div className="heavy-glass-card rounded-2xl p-8 flex items-center gap-6 transition-all duration-300 hover:-translate-y-1 hover:bg-white/30">
          <div className="w-14 h-14 rounded-2xl bg-white/40 backdrop-blur-sm flex items-center justify-center text-on-surface-variant shadow-sm border border-white/60">
            <span className="material-symbols-outlined text-[28px]">hourglass_empty</span>
          </div>
          <div>
            <div className="font-display-lg text-[40px] font-bold leading-tight mb-1 text-on-surface-variant">{pendingRequests.length}</div>
            <div className="font-label-md text-on-surface-variant uppercase tracking-widest text-xs">Pending Requests</div>
          </div>
        </div>

        <div className="heavy-glass-card rounded-2xl p-8 flex items-center gap-6 transition-all duration-300 hover:-translate-y-1 hover:bg-white/30">
          <div className="w-14 h-14 rounded-2xl bg-white/60 backdrop-blur-sm flex items-center justify-center text-secondary shadow-sm border border-white/80">
            <span className="material-symbols-outlined text-[28px]">chat_bubble</span>
          </div>
          <div>
            <div className="font-display-lg text-[40px] font-bold leading-tight mb-1 text-on-background">{connections.length}</div>
            <div className="font-label-md text-on-surface-variant uppercase tracking-widest text-xs">Conversations</div>
          </div>
        </div>

        <div className="heavy-glass-card rounded-2xl p-8 flex items-center gap-6 transition-all duration-300 hover:-translate-y-1 hover:bg-white/30">
          <div className="w-14 h-14 rounded-2xl bg-white/60 backdrop-blur-sm flex items-center justify-center text-tertiary shadow-sm border border-white/80">
            <span className="material-symbols-outlined text-[28px]">target</span>
          </div>
          <div>
            <div className="font-display-lg text-[40px] font-bold leading-tight mb-1 text-on-background">{userData?.skills?.length || 0}</div>
            <div className="font-label-md text-on-surface-variant uppercase tracking-widest text-xs">Skills Listed</div>
          </div>
        </div>
      </section>

      {/* ===== QUICK ACTIONS ===== */}
      <section className="heavy-glass-card rounded-2xl p-8">
        <h2 className="font-headline-md text-headline-md mb-8 flex items-center gap-3 text-on-background font-semibold">
          <span className="material-symbols-outlined text-primary text-[28px]">bolt</span>
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-5">
          <button
            className="bg-primary/90 backdrop-blur-md hover:bg-primary text-white font-label-md py-3.5 px-8 rounded-full flex items-center gap-2 transition-all shadow-md hover:shadow-lg border border-primary/50 cursor-pointer"
            onClick={() => navigate('/explore')}
          >
            <span className="material-symbols-outlined text-[20px]">search</span>
            Explore Mentors
          </button>

          <button
            className="bg-white/50 backdrop-blur-md hover:bg-white/70 border border-white/80 text-on-surface font-label-md py-3.5 px-8 rounded-full flex items-center gap-2 transition-all shadow-sm hover:shadow-md cursor-pointer"
            onClick={() => navigate('/connections')}
          >
            <span className="material-symbols-outlined text-[20px]">handshake</span>
            My Connections
          </button>

          <button
            className="bg-white/50 backdrop-blur-md hover:bg-white/70 border border-white/80 text-on-surface font-label-md py-3.5 px-8 rounded-full flex items-center gap-2 transition-all shadow-sm hover:shadow-md cursor-pointer"
            onClick={() => navigate('/messaging')}
          >
            <span className="material-symbols-outlined text-[20px]">chat</span>
            Messages
          </button>

          <button
            className="bg-white/50 backdrop-blur-md hover:bg-white/70 border border-white/80 text-on-surface font-label-md py-3.5 px-8 rounded-full flex items-center gap-2 transition-all shadow-sm hover:shadow-md cursor-pointer"
            onClick={() => navigate('/profile')}
          >
            <span className="material-symbols-outlined text-[20px]">edit</span>
            Edit Profile
          </button>
        </div>
      </section>

      {/* ===== TWO COLUMN LAYOUT (NOTIFICATIONS & INCOMING REQUESTS) ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Notifications Column */}
        <section className={`heavy-glass-card rounded-2xl p-8 flex flex-col ${userData?.role === 'Alumni' ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <h2 className="font-headline-md text-headline-md mb-8 flex items-center gap-3 text-on-background font-semibold">
            <span className="material-symbols-outlined text-secondary text-[28px]">notifications</span>
            Notifications
          </h2>
          <div className="space-y-4 flex-1">
            {notifications.map((item, index) => (
              <div
                key={index}
                className="bg-white/40 backdrop-blur-sm rounded-xl p-5 border border-white/60 shadow-sm flex items-center gap-5 hover:bg-white/60 transition-colors cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-[20px]">push_pin</span>
                </div>
                <span className="font-body-md text-on-surface font-medium">{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Incoming Requests Column (Alumni Only) */}
        {userData?.role === 'Alumni' && (
          <section className="heavy-glass-card rounded-2xl p-8 flex flex-col">
            <h2 className="font-headline-md text-headline-md mb-8 flex items-center gap-3 text-on-background font-semibold">
              <span className="material-symbols-outlined text-tertiary text-[28px]">inbox</span>
              Incoming Requests
              {pendingRequests.length > 0 && (
                <span className="ml-auto text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold border border-amber-300">
                  {pendingRequests.length} pending
                </span>
              )}
            </h2>

            {incomingRequests.length === 0 ? (
              <div className="bg-white/40 backdrop-blur-sm rounded-xl p-8 border border-white/60 text-center text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl block mb-2 opacity-50">mark_email_read</span>
                <p className="font-label-md">No incoming requests yet</p>
                <p className="text-xs mt-1">Student connection requests will show here.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {incomingRequests.map((request) => (
                  <div
                    key={request._id}
                    className="bg-surface rounded-2xl p-6 shadow-md hover:shadow-lg transition-all group relative overflow-hidden flex flex-col items-center text-center gap-4"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-tertiary/10 rounded-full blur-xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                    <div
                      className="flex flex-col items-center gap-3 w-full relative z-10 cursor-pointer"
                      onClick={() => openRequestProfile(request)}
                      title="View student's profile"
                    >
                      <UserAvatarSafe user={request.student} size="xl" />
                      <div className="w-full">
                        <h3 className="font-headline-md text-xl text-on-surface font-bold group-hover:text-primary transition-colors truncate">
                          {request.student?.name || 'Student'}
                        </h3>
                        <p className="text-sm text-on-surface-variant mt-1 hover:underline">Click to view profile</p>
                      </div>
                    </div>
                    <p className="font-body-md text-sm text-on-surface-variant italic bg-surface-variant/30 p-4 rounded-xl border border-outline-variant/30 w-full relative z-10 mb-2">
                      "{request.message || 'No message provided.'}"
                    </p>
                    {request.status === 'Pending' ? (
                      <div className="flex gap-4 w-full relative z-10 mt-auto">
                        <button
                          className="flex-1 bg-[#475949] text-white font-label-md py-3 rounded-xl transition-all shadow-sm hover:bg-[#364438] cursor-pointer"
                          onClick={() => handleRequestAction(request._id, 'Accepted')}
                        >
                          Accept
                        </button>
                        <button
                          className="flex-1 bg-surface-variant/50 hover:bg-error/10 text-error font-label-md font-bold py-3 rounded-xl transition-all cursor-pointer"
                          onClick={() => handleRequestAction(request._id, 'Rejected')}
                        >
                          Decline
                        </button>
                      </div>
                    ) : (
                      <div className="relative z-10 mt-auto pt-2">
                        <span className={`text-sm px-4 py-1.5 rounded-full font-bold border ${
                          request.status === 'Accepted' ? 'bg-primary-fixed text-on-primary-fixed border-primary-fixed-dim' : 'bg-error-container text-on-error-container border-error-container/50'
                        }`}>
                          {request.status}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* ===== PROFILE MODAL ===== */}
      {modalUser && (
        <UserProfileModal
          user={modalUser}
          onClose={() => { setModalUser(null); setModalRequestId(null); setModalRequestStatus(null); }}
          actions={
            modalRequestStatus === 'Pending' ? (
              <>
                <button
                  className="bg-primary text-white px-5 py-2.5 rounded-xl font-label-md hover:bg-primary/90 transition-colors cursor-pointer"
                  onClick={() => handleRequestAction(modalRequestId, 'Accepted')}
                >
                  <span className="material-symbols-outlined text-sm align-middle mr-1">check</span> Accept Request
                </button>
                <button
                  className="bg-error/10 text-error border border-error/30 px-5 py-2.5 rounded-xl font-label-md hover:bg-error/20 transition-colors cursor-pointer"
                  onClick={() => handleRequestAction(modalRequestId, 'Rejected')}
                >
                  <span className="material-symbols-outlined text-sm align-middle mr-1">close</span> Decline
                </button>
              </>
            ) : (
              <button
                className="bg-white/60 border border-white/80 px-5 py-2.5 rounded-xl font-label-md hover:bg-white/80 transition-colors cursor-pointer"
                onClick={() => { setModalUser(null); setModalRequestId(null); }}
              >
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