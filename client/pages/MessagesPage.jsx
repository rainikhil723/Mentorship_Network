import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { UserAvatarSafe } from '../components/DashboardLayout';

function MessagesPage() {
  const { connectionId } = useParams();
  const navigate = useNavigate();
  const { userData } = useContext(AuthContext);

  // Conversation list state
  const [connections, setConnections] = useState([]);
  const [loadingConnections, setLoadingConnections] = useState(true);

  // Active chat state
  const [messages, setMessages] = useState([]);
  const [activeConnection, setActiveConnection] = useState(null);
  const [text, setText] = useState('');
  const [tone, setTone] = useState('Professional');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState('');

  // Search conversations
  const [convSearch, setConvSearch] = useState('');

  // Fetch all connections for the sidebar
  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const res = await API.get('/connections/my');
        setConnections(res.data?.data || []);
      } catch (err) {
        console.error('Failed to load connections:', err);
      } finally {
        setLoadingConnections(false);
      }
    };
    fetchConnections();
  }, []);

  // When connectionId changes (from URL or click), load messages
  useEffect(() => {
    if (!connectionId) {
      setMessages([]);
      setActiveConnection(null);
      return;
    }

    const fetchMessages = async () => {
      setLoadingMessages(true);
      setError('');
      try {
        const messagesRes = await API.get(`/messages/${connectionId}`);
        setMessages(messagesRes.data?.data || []);

        // Find the active connection object
        const active = connections.find(c => c._id === connectionId);
        setActiveConnection(active || null);
      } catch (err) {
        setError('Unable to load conversation.');
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchMessages();
  }, [connectionId, connections]);

  const getOtherUser = (connection) => {
    if (!connection) return null;
    if (userData?._id && connection.student?._id === userData._id) {
      return connection.mentor;
    }
    return connection.student;
  };

  // AI MAGIC FUNCTION 🚀
  const handleEnhanceMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setIsEnhancing(true);
    try {
      const res = await API.post('/ai/enhance-chat', { 
        draftText: text, 
        tone: tone 
      });
      
      if (res.data?.success) {
        setText(res.data.enhancedText);
      }
    } catch (err) {
      console.error("AI Error:", err);
      setError('Failed to enhance message with AI.');
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !connectionId) return;

    try {
      const res = await API.post('/messages/send', { connectionId, text });
      setMessages((prev) => [...prev, res.data?.data]);
      setText('');
    } catch (err) {
      setError('Failed to send message.');
    }
  };

  // Filter conversations by search
  const filteredConnections = connections.filter(conn => {
    if (!convSearch.trim()) return true;
    const other = getOtherUser(conn);
    return (other?.name || '').toLowerCase().includes(convSearch.toLowerCase());
  });

  const otherUser = getOtherUser(activeConnection);

  // Format time
  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="messaging-layout">
      {/* ===== LEFT: CONVERSATION LIST ===== */}
      <div className="conversation-list">
        <div className="conversation-list-header">
          <h3>💬 Conversations</h3>
          <input
            type="text"
            className="input"
            placeholder="Search conversations..."
            value={convSearch}
            onChange={(e) => setConvSearch(e.target.value)}
          />
        </div>

        <div className="conversation-items">
          {loadingConnections ? (
            <div style={{ padding: '20px' }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ display: 'flex', gap: '12px', padding: '12px', opacity: 0.5 }}>
                  <div className="skeleton" style={{ width: '44px', height: '44px', borderRadius: '50%', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div className="skeleton" style={{ width: '60%', height: '12px', marginBottom: '6px' }} />
                    <div className="skeleton" style={{ width: '80%', height: '10px' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredConnections.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px' }}>
              <div className="empty-state-icon">💬</div>
              <h3 style={{ fontSize: '0.95rem' }}>No conversations</h3>
              <p style={{ fontSize: '0.8rem' }}>Connect with mentors first</p>
            </div>
          ) : (
            filteredConnections.map((conn) => {
              const other = getOtherUser(conn);
              const isActive = conn._id === connectionId;
              return (
                <div
                  key={conn._id}
                  className={`conversation-item ${isActive ? 'active' : ''}`}
                  onClick={() => navigate(`/messages/${conn._id}`)}
                >
                  <UserAvatarSafe user={other} size="md" />
                  <div className="conversation-item-info">
                    <div className="name">
                      {other?.name || 'User'}
                      <span className="status-dot status-online" style={{ marginLeft: '4px' }} />
                    </div>
                    <div className="snippet">
                      {other?.role}{other?.company ? ` • ${other.company}` : ''}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ===== RIGHT: CHAT WINDOW ===== */}
      {!connectionId ? (
        <div className="chat-window">
          <div className="chat-empty-state">
            <div className="icon">💬</div>
            <h3>Select a conversation</h3>
            <p>Choose a connection from the left to start chatting</p>
          </div>
        </div>
      ) : (
        <div className="chat-window">
          {/* Chat Header */}
          <div className="chat-header">
            <UserAvatarSafe user={otherUser} size="md" />
            <div className="chat-header-info">
              <div className="name">{otherUser?.name || 'Conversation'}</div>
              <div className="status">
                <span className="status-dot status-online" />
                {otherUser?.role || 'Member'}
              </div>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="chat-messages">
            {error && (
              <p style={{ color: 'var(--color-danger)', textAlign: 'center', fontSize: '0.85rem' }}>{error}</p>
            )}
            
            {loadingMessages ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-muted)' }}>
                Loading conversation...
              </div>
            ) : messages.length === 0 ? (
              <div className="chat-empty-state" style={{ flex: 1 }}>
                <div className="icon">👋</div>
                <h3>No messages yet</h3>
                <p>Say hi to start the conversation!</p>
              </div>
            ) : (
              messages.map((message, index) => {
                const isMine = userData?._id && message.sender === userData._id;
                const senderUser = isMine ? userData : otherUser;
                return (
                  <div key={message._id || index} className={`chat-bubble-row ${isMine ? 'mine' : ''}`}>
                    <UserAvatarSafe user={senderUser} size="sm" />
                    <div>
                      <div className={`chat-bubble ${isMine ? 'mine' : 'theirs'}`}>
                        {message.text}
                      </div>
                      <div className="chat-bubble-time" style={{ textAlign: isMine ? 'right' : 'left' }}>
                        {formatTime(message.createdAt)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Chat Input */}
          <div className="chat-input-area">
            <form onSubmit={handleSend} className="chat-input-row">
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="select"
              >
                <option value="Professional">Professional</option>
                <option value="Friendly">Friendly</option>
                <option value="Polite">Polite</option>
                <option value="Direct">Direct</option>
              </select>

              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type your message..."
                className="input"
              />

              {/* ✨ AI Enhance Button */}
              <button 
                type="button" 
                onClick={handleEnhanceMessage}
                disabled={isEnhancing || !text.trim()}
                className="btn btn-accent btn-sm"
              >
                {isEnhancing ? '✨...' : '✨ Enhance'}
              </button>

              {/* Send Button */}
              <button 
                type="submit" 
                disabled={!text.trim()}
                className="btn btn-primary btn-sm"
              >
                Send →
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MessagesPage;