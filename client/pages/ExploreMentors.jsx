import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import { UserAvatarSafe } from '../components/DashboardLayout';
import UserProfileModal from '../components/UserProfileModal';

function ExploreMentors() {
  const { userData } = useContext(AuthContext);
  
  const [alumniList, setAlumniList] = useState([]);
  const [connectedIds, setConnectedIds] = useState(new Set());
  const [sentRequestIds, setSentRequestIds] = useState(new Set());
  const [selectedRole, setSelectedRole] = useState('Alumni');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [industryFilter, setIndustryFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const [allSkills, setAllSkills] = useState([]);
  const [modalUser, setModalUser] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const alumniRes = await API.get('/users/alumni', {
          params: { role: selectedRole }
        });
        const users = alumniRes.data.data || [];
        setAlumniList(users);

        const skillSet = new Set();
        users.forEach(u => {
          (u.skills || []).forEach(s => {
            if (s.trim()) skillSet.add(s.trim());
          });
        });
        setAllSkills([...skillSet].sort());

        const myRes = await API.get('/connections/my');
        const myConnections = myRes.data?.data || [];

        const idSet = new Set();
        myConnections.forEach(c => {
          if (c.student?._id) idSet.add(c.student._id);
          if (c.mentor?._id) idSet.add(c.mentor._id);
        });

        const pendingSet = new Set();
        try {
          const incomingRes = await API.get('/connections/incoming');
          const incoming = incomingRes.data?.data || [];
          incoming.forEach(c => {
            if (c.status === 'Accepted' && c.student?._id) {
              idSet.add(c.student._id);
            }
            if (c.status === 'Pending' && c.student?._id) {
              pendingSet.add(c.student._id);
            }
          });
        } catch (e) {
          // Non-critical
        }

        if (userData?._id) idSet.delete(userData._id);

        setConnectedIds(idSet);
        setSentRequestIds(pendingSet);
      } catch (err) {
        console.error('Explore fetch error:', err);
        setError('Failed to load mentors.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedRole, userData]);

  const handleConnect = async (mentorId) => {
    try {
      const res = await API.post('/connections/request', { mentorId });
      setActionMessage(res.data.message || 'Request sent successfully!');
      setSentRequestIds(prev => new Set([...prev, mentorId]));
    } catch (err) {
      setActionMessage(err.response?.data?.message || 'Failed to send request.');
    }
  };

  const toggleSkill = (skill) => {
    setSelectedSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill) 
        : [...prev, skill]
    );
  };

  const filteredMentors = alumniList
    .filter(mentor => !connectedIds.has(mentor._id))
    .filter(mentor => {
      if (selectedSkills.length === 0) return true;
      const mentorSkills = (mentor.skills || []).map(s => s.toLowerCase());
      return selectedSkills.some(s => mentorSkills.includes(s.toLowerCase()));
    })
    .filter(mentor => {
      if (!industryFilter.trim()) return true;
      return (mentor.industry || '').toLowerCase().includes(industryFilter.toLowerCase());
    })
    .filter(mentor => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        (mentor.name || '').toLowerCase().includes(q) ||
        (mentor.company || '').toLowerCase().includes(q) ||
        (mentor.college || '').toLowerCase().includes(q) ||
        (mentor.skills || []).some(s => s.toLowerCase().includes(q))
      );
    });

  const getMatchCount = (mentor) => {
    if (!userData?.skills?.length || !mentor?.skills?.length) return 0;
    const mySkills = new Set(userData.skills.map(s => s.toLowerCase()));
    return mentor.skills.filter(s => mySkills.has(s.toLowerCase())).length;
  };

  const isRequestSent = (mentorId) => sentRequestIds.has(mentorId);

  return (
    <div>
      {actionMessage && (
        <div style={{ 
          padding: '12px 18px', 
          background: 'var(--accent-blue-dim)', 
          color: 'var(--accent-blue)', 
          borderRadius: 'var(--radius-md)', 
          marginBottom: '20px',
          fontSize: '0.875rem',
          fontWeight: '500',
          border: '1px solid rgba(10, 132, 255, 0.15)',
          animation: 'fadeIn 0.3s ease'
        }}>
          {actionMessage}
        </div>
      )}

      {error && <p style={{ color: 'var(--accent-red)', marginBottom: '16px' }}>{error}</p>}

      <div className="explore-layout">
        {/* ===== LEFT FILTER SIDEBAR ===== */}
        <div className="explore-filters">
          {/* Search */}
          <div className="filter-section">
            <div className="filter-label">🔍 Search</div>
            <input
              type="text"
              className="input"
              placeholder="Search by name, company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Role Toggle */}
          <div className="filter-section">
            <div className="filter-label">👥 Role</div>
            <div className="role-toggle">
              <button
                className={selectedRole === 'Alumni' ? 'active' : ''}
                onClick={() => setSelectedRole('Alumni')}
              >
                Alumni
              </button>
              <button
                className={selectedRole === 'Student' ? 'active' : ''}
                onClick={() => setSelectedRole('Student')}
              >
                Students
              </button>
            </div>
          </div>

          {/* Industry Filter */}
          <div className="filter-section">
            <div className="filter-label">🏢 Industry</div>
            <input
              type="text"
              className="input"
              placeholder="e.g. Technology, Finance..."
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
            />
          </div>

          {/* Skills Filter */}
          <div className="filter-section">
            <div className="filter-label">🛠️ Skills</div>
            {allSkills.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>No skills found</p>
            ) : (
              <div className="filter-pills">
                {allSkills.slice(0, 20).map((skill) => (
                  <span
                    key={skill}
                    className={`pill ${selectedSkills.includes(skill) ? 'pill-active' : ''}`}
                    onClick={() => toggleSkill(skill)}
                    style={{ cursor: 'pointer' }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
            {selectedSkills.length > 0 && (
              <button 
                className="btn btn-ghost btn-sm" 
                style={{ marginTop: '10px', fontSize: '0.75rem' }}
                onClick={() => setSelectedSkills([])}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* ===== RESULTS GRID ===== */}
        <div className="explore-results">
          <div className="explore-results-header">
            <h2>
              {selectedRole === 'Student' ? '🎓 Available Students' : '🎓 Available Mentors'}
              <span className="results-count">({filteredMentors.length} found)</span>
            </h2>
          </div>

          {loading ? (
            <div className="mentor-grid">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="mentor-card" style={{ opacity: 0.5, cursor: 'default' }}>
                  <div className="skeleton" style={{ width: '50px', height: '50px', borderRadius: '50%', marginBottom: '12px' }} />
                  <div className="skeleton" style={{ width: '60%', height: '16px', marginBottom: '8px' }} />
                  <div className="skeleton" style={{ width: '40%', height: '12px', marginBottom: '16px' }} />
                  <div className="skeleton" style={{ width: '100%', height: '36px' }} />
                </div>
              ))}
            </div>
          ) : filteredMentors.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <h3>No mentors found</h3>
              <p>Try adjusting your filters or search query</p>
            </div>
          ) : (
            <div className="mentor-grid">
              {filteredMentors.map((mentor) => {
                const matchCount = getMatchCount(mentor);
                const alreadySent = isRequestSent(mentor._id);
                return (
                  <div 
                    key={mentor._id} 
                    className="mentor-card clickable"
                    onClick={() => setModalUser(mentor)}
                  >
                    <div className="mentor-card-header" title="View full profile">
                      <UserAvatarSafe user={mentor} size="lg" />
                      <div className="mentor-card-info">
                        <h4>{mentor.name}</h4>
                        <span className="role-text">
                          {mentor.company ? `${mentor.role} at ${mentor.company}` : mentor.role}
                        </span>
                      </div>
                    </div>

                    {matchCount > 0 && (
                      <div className="mentor-card-match">
                        ✨ {matchCount} skill{matchCount > 1 ? 's' : ''} in common
                      </div>
                    )}

                    <div className="mentor-card-skills">
                      {(mentor.skills || []).slice(0, 5).map((skill, i) => (
                        <span key={i} className="pill">{skill}</span>
                      ))}
                      {(mentor.skills || []).length > 5 && (
                        <span className="pill" style={{ opacity: 0.6 }}>+{mentor.skills.length - 5}</span>
                      )}
                      {(!mentor.skills || mentor.skills.length === 0) && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>No skills listed</span>
                      )}
                    </div>

                    {mentor.experience && (
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: '14px' }}>
                        ⭐ {mentor.experience}
                      </p>
                    )}

                    {alreadySent ? (
                      <button className="btn btn-sent btn-block" disabled onClick={(e) => e.stopPropagation()}>
                        ✓ Request Sent
                      </button>
                    ) : (
                      <button
                        className="btn btn-primary btn-block"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConnect(mentor._id);
                        }}
                      >
                        🤝 Send Connection Request
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ===== PROFILE MODAL ===== */}
      {modalUser && (
        <UserProfileModal
          user={modalUser}
          onClose={() => setModalUser(null)}
          actions={
            <>
              {isRequestSent(modalUser._id) ? (
                <button className="btn btn-sent" disabled>✓ Request Sent</button>
              ) : (
                <button 
                  className="btn btn-primary" 
                  onClick={() => {
                    handleConnect(modalUser._id);
                    setModalUser(null);
                  }}
                >
                  🤝 Send Connection Request
                </button>
              )}
              <button className="btn btn-secondary" onClick={() => setModalUser(null)}>
                Close
              </button>
            </>
          }
        />
      )}
    </div>
  );
}

export default ExploreMentors;
