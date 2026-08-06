import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client'; 
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { UserAvatarSafe } from '../components/DashboardLayout';

//  Socket Initialize kiya 
const socket = io('http://localhost:5001');

function MessagesPage() {
  const { connectionId } = useParams();
  const navigate = useNavigate();
  const { userData } = useContext(AuthContext);

  const [connections, setConnections] = useState([]);
  const [loadingConnections, setLoadingConnections] = useState(true);

  const [messages, setMessages] = useState([]);
  const [activeConnection, setActiveConnection] = useState(null);
  const [text, setText] = useState('');
  const [tone, setTone] = useState('Professional');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState('');

  const [convSearch, setConvSearch] = useState('');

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
        const active = connections.find(c => c._id === connectionId);
        setActiveConnection(active || null);
      } catch (err) {
        setError('Unable to load conversation.');
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchMessages();

    // . Jaise hi chat khule, Socket Room join karo
    socket.emit("join_room", connectionId);

    //  Naye message ka wait karo aur aate hi list me add karo
    const handleReceiveMessage = (newMessage) => {
      setMessages((prev) => [...prev, newMessage]);
    };
    socket.on("receive_message", handleReceiveMessage);

    // Cleanup: Jab chat band ho, listener hata do
    return () => {
      socket.off("receive_message", handleReceiveMessage);
    };
  }, [connectionId, connections]);

  const getOtherUser = (connection) => {
    if (!connection) return null;
    if (userData?._id && connection.student?._id === userData._id) {
      return connection.mentor;
    }
    return connection.student;
  };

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
      // Database me message save kiya
      const res = await API.post('/messages/send', { connectionId, text });
      const newMsg = res.data?.data;
      
      setMessages((prev) => [...prev, newMsg]); // Apni screen pe dikhaya
      setText('');

      // Socket se doosre user ko turant message bheja
      socket.emit("send_message", {
        room: connectionId,
        ...newMsg
      });

    } catch (err) {
      setError('Failed to send message.');
    }
  };

  const filteredConnections = connections.filter(conn => {
    if (!convSearch.trim()) return true;
    const other = getOtherUser(conn);
    return (other?.name || '').toLowerCase().includes(convSearch.toLowerCase());
  });

  const otherUser = getOtherUser(activeConnection);

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex-1 flex overflow-hidden p-2 md:p-4 gap-4 md:gap-6 h-[calc(100vh-140px)]">
      {/* ===== LEFT: CONVERSATIONS LIST SIDEBAR ===== */}
      <div className="w-full md:w-80 lg:w-96 flex flex-col glass-panel rounded-[24px] overflow-hidden shrink-0 relative z-10">
        <div className="p-5 border-b border-white/40">
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-on-surface">forum</span>
            <h2 className="font-headline-md text-xl font-bold text-on-surface">Conversations</h2>
          </div>
          <div className="relative group">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm group-focus-within:text-primary transition-colors">
              search
            </span>
            <input
              type="text"
              className="w-full bg-white/40 border border-white/50 rounded-2xl py-2 pl-9 pr-4 text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all text-sm"
              placeholder="Search conversations..."
              value={convSearch}
              onChange={(e) => setConvSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
          {loadingConnections ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-[20px] bg-white/30 animate-pulse">
                  <div className="w-12 h-12 rounded-full bg-white/60 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-white/60 rounded w-1/2" />
                    <div className="h-3 bg-white/40 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredConnections.length === 0 ? (
            <div className="p-8 text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl block mb-2 opacity-50">chat_bubble_outline</span>
              <h3 className="font-headline-md text-sm font-semibold mb-1">No conversations</h3>
              <p className="text-xs">Connect with mentors first to start chatting</p>
            </div>
          ) : (
            filteredConnections.map((conn) => {
              const other = getOtherUser(conn);
              const isActive = conn._id === connectionId;
              return (
                <div
                  key={conn._id}
                  className={`flex items-center gap-3 p-3 rounded-[20px] cursor-pointer transition-all border ${
                    isActive
                      ? 'bg-primary/20 border-primary/40 shadow-xs'
                      : 'hover:bg-white/40 border-transparent hover:border-white/50'
                  }`}
                  onClick={() => navigate(`/messages/${conn._id}`)}
                >
                  <div className="relative shrink-0">
                    <UserAvatarSafe user={other} size="md" />
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-primary rounded-full border-2 border-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <h3 className="font-label-md text-sm font-bold text-on-surface truncate">
                        {other?.name || 'User'}
                      </h3>
                    </div>
                    <p className="text-xs text-on-surface-variant truncate">
                      {other?.role}{other?.company ? ` • ${other.company}` : ''}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ===== RIGHT: CHAT WINDOW ===== */}
      {!connectionId ? (
        <div className="hidden md:flex flex-1 flex-col items-center justify-center glass-panel rounded-[24px] p-8 text-center text-on-surface-variant">
          <span className="material-symbols-outlined text-5xl mb-3 opacity-40">chat</span>
          <h3 className="font-headline-md text-xl font-semibold mb-1">Select a conversation</h3>
          <p className="text-sm">Choose a connection from the left to start chatting</p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col glass-panel rounded-[24px] overflow-hidden">
          {/* Chat Header */}
          <div className="px-6 py-4 border-b border-white/40 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <UserAvatarSafe user={otherUser} size="md" />
              </div>
              <div>
                <h3 className="font-label-md text-base font-bold text-on-surface">
                  {otherUser?.name || 'Conversation'}
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  <span className="text-xs text-on-surface-variant">
                    {otherUser?.role || 'Member'} • Online
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 scroll-smooth">
            {error && (
              <div className="bg-error-container/30 border border-error/30 text-error p-3 rounded-xl text-xs text-center font-medium">
                {error}
              </div>
            )}

            {loadingMessages ? (
              <div className="text-center py-12 text-on-surface-variant text-sm">
                Loading conversation...
              </div>
            ) : messages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-on-surface-variant p-8">
                <span className="material-symbols-outlined text-4xl mb-2 opacity-40">waving_hand</span>
                <h3 className="font-headline-md text-base font-semibold">No messages yet</h3>
                <p className="text-xs">Say hi to start the conversation!</p>
              </div>
            ) : (
              messages.map((message, index) => {
                const isMine = userData?._id && message.sender === userData._id;
                const senderUser = isMine ? userData : otherUser;
                return (
                  <div
                    key={message._id || index}
                    className={`flex gap-3 max-w-[85%] ${isMine ? 'self-end flex-row-reverse' : ''}`}
                  >
                    <div className="shrink-0 mt-auto hidden sm:block">
                      <UserAvatarSafe user={senderUser} size="sm" />
                    </div>
                    <div className={`flex flex-col gap-1 ${isMine ? 'items-end' : ''}`}>
                      <div className={`p-4 rounded-[20px] text-sm leading-relaxed shadow-xs ${
                        isMine ? 'message-bubble-sent text-white' : 'message-bubble-received text-on-surface'
                      }`}>
                        {message.text}
                      </div>
                      <span className="text-[10px] text-on-surface-variant px-1">
                        {formatTime(message.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-white/40 shrink-0">
            <form onSubmit={handleSend} className="flex items-center gap-2 bg-white/40 backdrop-blur-md rounded-[20px] border border-white/50 p-2 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/50 transition-all">
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="bg-white/60 border border-white/60 rounded-xl px-2.5 py-2 text-xs font-medium text-on-surface outline-none cursor-pointer"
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
                className="w-full bg-transparent border-none text-on-surface placeholder:text-on-surface-variant/70 py-2 px-3 focus:outline-none focus:ring-0 text-sm"
              />

              <button
                type="button"
                onClick={handleEnhanceMessage}
                disabled={isEnhancing || !text.trim()}
                className="px-3 py-2 bg-gradient-to-r from-primary/10 to-tertiary/10 text-tertiary border border-tertiary/30 rounded-xl text-xs font-bold hover:from-primary/20 hover:to-tertiary/20 transition-all cursor-pointer disabled:opacity-40 shrink-0 flex items-center gap-1 shadow-sm"
                title="Enhance message with AI"
              >
                <span className="material-symbols-outlined text-xs">magic_button</span>
                {isEnhancing ? '...' : 'Enhance'}
              </button>

              <button
                type="submit"
                disabled={!text.trim()}
                className="p-2.5 bg-primary/80 text-white rounded-[16px] hover:bg-primary transition-colors shrink-0 flex items-center justify-center backdrop-blur-sm cursor-pointer disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-sm">send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MessagesPage;