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
    <div className="space-y-6">
      {actionMessage && (
        <div className="bg-primary-container/30 border border-primary/30 text-primary p-4 rounded-xl font-label-md transition-all">
          {actionMessage}
        </div>
      )}

      {error && (
        <div className="bg-error-container/30 border border-error/30 text-error p-4 rounded-xl font-label-md">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start">
        {/* ===== LEFT FILTER SIDEBAR ===== */}
        <aside className="glass-card bg-surface rounded-2xl p-6 sticky top-[100px] space-y-6">
          {/* Search */}
          <div>
            <h3 className="flex items-center gap-2 font-label-md text-xs text-on-surface-variant uppercase tracking-wider mb-3">
              <span className="material-symbols-outlined text-sm">search</span>
              Search
            </h3>
            <input
              type="text"
              className="w-full bg-white/40 border border-white/60 rounded-lg py-2 px-3 text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all text-sm"
              placeholder="Search by name, company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Role Toggle */}
          <div>
            <h3 className="flex items-center gap-2 font-label-md text-xs text-on-surface-variant uppercase tracking-wider mb-3">
              <span className="material-symbols-outlined text-sm">group</span>
              Role
            </h3>
            <div className="flex p-1 bg-white/40 border border-white/60 rounded-lg shadow-sm">
              <button
                className={`flex-1 py-1.5 rounded-md font-label-md text-sm transition-all cursor-pointer ${
                  selectedRole === 'Alumni'
                    ? 'bg-primary text-white shadow-sm font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-white/40'
                }`}
                onClick={() => setSelectedRole('Alumni')}
              >
                Alumni
              </button>
              <button
                className={`flex-1 py-1.5 rounded-md font-label-md text-sm transition-all cursor-pointer ${
                  selectedRole === 'Student'
                    ? 'bg-primary text-white shadow-sm font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-white/40'
                }`}
                onClick={() => setSelectedRole('Student')}
              >
                Students
              </button>
            </div>
          </div>

          {/* Industry Filter */}
          <div>
            <h3 className="flex items-center gap-2 font-label-md text-xs text-on-surface-variant uppercase tracking-wider mb-3">
              <span className="material-symbols-outlined text-sm">business</span>
              Industry
            </h3>
            <input
              type="text"
              className="w-full bg-white/40 border border-white/60 rounded-lg py-2 px-3 text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all text-sm"
              placeholder="e.g. Technology, Finance..."
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
            />
          </div>

          {/* Skills Filter */}
          <div>
            <h3 className="flex items-center gap-2 font-label-md text-xs text-on-surface-variant uppercase tracking-wider mb-3">
              <span className="material-symbols-outlined text-sm">build</span>
              Skills
            </h3>
            {allSkills.length === 0 ? (
              <p className="text-xs text-on-surface-variant font-label-md">No skills found</p>
            ) : (
              <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
                {allSkills.slice(0, 25).map((skill) => {
                  const isSelected = selectedSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-primary text-white border-primary shadow-xs font-semibold'
                          : 'bg-white/50 border-white/80 text-on-surface-variant hover:bg-white/80'
                      }`}
                      onClick={() => toggleSkill(skill)}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            )}
            {selectedSkills.length > 0 && (
              <button
                className="mt-3 text-xs text-primary hover:underline cursor-pointer font-medium"
                onClick={() => setSelectedSkills([])}
              >
                Clear skill filters
              </button>
            )}
          </div>
        </aside>

        {/* ===== RESULTS CANVAS ===== */}
        <div className="flex flex-col gap-6">
          <header className="flex items-baseline gap-4 mb-2">
            <h2 className="font-headline-lg text-3xl font-bold text-on-background flex items-center gap-3">
              Available Mentors
            </h2>
            <span className="font-label-md text-sm text-on-surface-variant">({filteredMentors.length} found)</span>
          </header>

          {loading ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="glass-card bg-surface rounded-2xl p-6 flex flex-col gap-4 animate-pulse items-center">
                  <div className="w-20 h-20 rounded-full bg-surface-variant/60" />
                  <div className="space-y-3 w-full flex flex-col items-center">
                    <div className="h-5 bg-surface-variant/60 rounded w-1/2" />
                    <div className="h-4 bg-surface-variant/40 rounded w-1/3" />
                  </div>
                  <div className="w-full h-12 bg-surface-variant/40 rounded-xl mt-4" />
                </div>
              ))}
            </div>
          ) : filteredMentors.length === 0 ? (
            <div className="glass-card rounded-xl p-12 text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl block mb-2 opacity-50">search_off</span>
              <h3 className="font-headline-md text-lg font-semibold mb-1">No mentors found</h3>
              <p className="text-sm">Try adjusting your filters or search query</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {filteredMentors.map((mentor) => {
                const matchCount = getMatchCount(mentor);
                const alreadySent = isRequestSent(mentor._id);
                return (
                  <article
                    key={mentor._id}
                    className="glass-card bg-surface rounded-2xl p-6 flex flex-col gap-5 transition-all duration-300 hover:shadow-lg cursor-pointer text-center items-center"
                    onClick={() => setModalUser(mentor)}
                  >
                    <div className="flex flex-col items-center gap-4 w-full">
                      <UserAvatarSafe user={mentor} size="xl" />
                      <div className="w-full">
                        <h3 className="font-headline-md text-xl font-bold text-on-surface m-0 hover:text-primary transition-colors truncate">
                          {mentor.name}
                        </h3>
                        <p className="font-body-md text-sm text-on-surface-variant truncate mt-1">
                          {mentor.company ? `${mentor.role} at ${mentor.company}` : mentor.role}
                        </p>
                      </div>
                    </div>

                    {matchCount > 0 && (
                      <div className="inline-flex items-center justify-center gap-1 text-xs px-3 py-1.5 rounded-full bg-primary-fixed/80 text-on-primary-fixed font-bold border border-primary-fixed-dim">
                        <span className="material-symbols-outlined text-[14px] text-amber-500 mr-1 align-middle">stars</span> {matchCount} skill{matchCount > 1 ? 's' : ''} in common
                      </div>
                    )}

                    <div className="flex-1 py-1 w-full flex flex-col items-center">
                      <div className="flex flex-wrap justify-center gap-2 mb-4">
                        {(mentor.skills || []).slice(0, 3).map((skill, i) => (
                          <span key={i} className="text-xs px-3 py-1 rounded-full bg-surface-variant/30 border border-outline-variant/30 text-on-surface font-semibold tracking-wide uppercase">
                            {skill}
                          </span>
                        ))}
                        {(mentor.skills || []).length > 3 && (
                          <span className="text-xs px-2.5 py-1 rounded-full bg-surface-variant/20 border border-outline-variant/20 text-on-surface-variant font-semibold">
                            +{mentor.skills.length - 3}
                          </span>
                        )}
                        {(!mentor.skills || mentor.skills.length === 0) && (
                          <span className="text-sm font-bold text-on-surface-variant">No skills listed</span>
                        )}
                      </div>

                      {mentor.experience && (
                        <p className="text-xs text-on-surface-variant font-bold flex items-center justify-center gap-1.5 mt-auto">
                          <span className="material-symbols-outlined text-sm text-amber-500">star</span>
                          <span>{mentor.experience}</span>
                        </p>
                      )}
                    </div>

                    {alreadySent ? (
                      <button
                        className="w-full bg-primary-fixed/30 text-on-primary-fixed font-label-md text-sm py-3 px-4 rounded-lg flex items-center justify-center gap-2 cursor-default border border-primary-fixed-dim/40"
                        disabled
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="material-symbols-outlined text-base">check</span>
                        Request Sent
                      </button>
                    ) : (
                      <button
                        className="w-full bg-[#475949] text-white font-label-md font-bold text-sm py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-[#364438] transition-colors mt-auto shadow-sm cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConnect(mentor._id);
                        }}
                      >
                        <span className="material-symbols-outlined text-[18px]">sell</span>
                        Send Connection Request
                      </button>
                    )}
                  </article>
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
                <button className="bg-primary-fixed text-on-primary-fixed border border-primary-fixed-dim px-5 py-2.5 rounded-xl font-label-md cursor-default" disabled>
                  <span className="material-symbols-outlined text-sm align-middle mr-1">check</span> Request Sent
                </button>
              ) : (
                <button
                  className="bg-primary text-white px-5 py-2.5 rounded-xl font-label-md hover:bg-primary/90 transition-colors cursor-pointer flex items-center gap-2"
                  onClick={() => {
                    handleConnect(modalUser._id);
                    setModalUser(null);
                  }}
                >
                  <span className="material-symbols-outlined text-base">handshake</span>
                  Send Connection Request
                </button>
              )}
              <button
                className="bg-white/60 border border-white/80 px-5 py-2.5 rounded-xl font-label-md hover:bg-white/80 transition-colors cursor-pointer"
                onClick={() => setModalUser(null)}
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

export default ExploreMentors;
