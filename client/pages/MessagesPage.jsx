import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';

function MessagesPage() {
  const { connectionId } = useParams();
  const [messages, setMessages] = useState([]);
  const [userData, setUserData] = useState(null);
  
  // Naye aur purane states
  const [text, setText] = useState('');
  const [tone, setTone] = useState('Professional'); // AI ke liye tone
  const [isEnhancing, setIsEnhancing] = useState(false); // AI loading state
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const [profileRes, messagesRes] = await Promise.all([
          API.get('/auth/profile'),
          API.get(`/messages/${connectionId}`)
        ]);
        setUserData(profileRes.data?.user || null);
        setMessages(messagesRes.data?.data || []);
      } catch (err) {
        setError('Unable to load conversation.');
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [connectionId]);

  // AI MAGIC FUNCTION 🚀
  const handleEnhanceMessage = async (e) => {
    e.preventDefault(); // Button click par form submit na ho
    if (!text.trim()) return;

    setIsEnhancing(true);
    try {
      // Dhyan dein: Apna backend route path yahan check karein.
      // Agar 'aiRoutes' /api/ai par mounted hai, toh API.post('/ai/enhance-chat') theek hai.
      const res = await API.post('/ai/enhance-chat', { 
        draftText: text, 
        tone: tone 
      });
      
      if (res.data?.success) {
        setText(res.data.enhancedText); // Textbox ko naye AI message se badal diya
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
    if (!text.trim()) return;

    try {
      const res = await API.post('/messages/send', { connectionId, text });
      setMessages((prev) => [...prev, res.data?.data]);
      setText('');
    } catch (err) {
      setError('Failed to send message.');
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h2>Messages</h2>
      <Link to="/connections" style={{ color: '#007bff', textDecoration: 'none' }}>← Back to connections</Link>

      {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
      {loading ? <p style={{ marginTop: '10px' }}>Loading conversation...</p> : null}

      {/* Chat History Box */}
      <div style={{ marginTop: '16px', border: '1px solid #ddd', borderRadius: '8px', padding: '12px', minHeight: '350px', maxHeight: '400px', overflowY: 'auto', backgroundColor: '#f9fafb' }}>
        {messages.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666', marginTop: '50px' }}>No messages yet. Say hi! 👋</p>
        ) : (
          messages.map((message, index) => {
            const isMine = userData?._id && message.sender === userData._id;
            return (
              <div key={message._id || index} style={{ marginBottom: '12px', textAlign: isMine ? 'right' : 'left' }}>
                <div style={{
                  display: 'inline-block',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  backgroundColor: isMine ? '#007bff' : '#e5e7eb',
                  color: isMine ? 'white' : 'black',
                  maxWidth: '70%'
                }}>
                  {message.text}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* New AI-Powered Input Form */}
      <form onSubmit={handleSend} style={{ marginTop: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
        
        {/* Tone Selector */}
        <select
          value={tone}
          onChange={(e) => setTone(e.target.value)}
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ccc', backgroundColor: '#fff', outline: 'none' }}
        >
          <option value="Professional">Professional</option>
          <option value="Friendly">Friendly</option>
          <option value="Polite">Polite</option>
          <option value="Direct">Direct</option>
        </select>

        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Draft your message..."
          style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #ccc', outline: 'none' }}
        />

        {/* ✨ AI Enhance Button */}
        <button 
          type="button" 
          onClick={handleEnhanceMessage}
          disabled={isEnhancing || !text.trim()}
          style={{ 
            padding: '10px 16px', 
            backgroundColor: isEnhancing || !text.trim() ? '#d8b4fe' : '#9333ea', 
            color: 'white', 
            border: 'none', 
            borderRadius: '6px', 
            cursor: isEnhancing || !text.trim() ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
            transition: '0.2s'
          }}
        >
          {isEnhancing ? '✨...' : '✨ Enhance'}
        </button>

        {/* Standard Send Button */}
        <button 
          type="submit" 
          disabled={!text.trim()}
          style={{ 
            padding: '10px 16px', 
            backgroundColor: !text.trim() ? '#93c5fd' : '#2563eb', 
            color: 'white', 
            border: 'none', 
            borderRadius: '6px',
            cursor: !text.trim() ? 'not-allowed' : 'pointer',
            fontWeight: 'bold'
          }}
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default MessagesPage;