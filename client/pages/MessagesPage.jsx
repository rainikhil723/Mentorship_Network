import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';

function MessagesPage() {
  const { connectionId } = useParams();
  const [messages, setMessages] = useState([]);
  const [userData, setUserData] = useState(null);
  const [text, setText] = useState('');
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
      <Link to="/connections" style={{ color: '#007bff' }}>Back to connections</Link>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading ? <p>Loading...</p> : null}

      <div style={{ marginTop: '16px', border: '1px solid #ddd', borderRadius: '8px', padding: '12px', minHeight: '250px' }}>
        {messages.length === 0 ? (
          <p>No messages yet.</p>
        ) : (
          messages.map((message, index) => {
            const isMine = userData?._id && message.sender === userData._id;
            return (
              <div key={message._id || index} style={{ marginBottom: '8px' }}>
                <strong>{isMine ? 'You' : 'Them'}:</strong> {message.text}
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleSend} style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message"
          style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
        />
        <button type="submit" style={{ padding: '8px 12px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '6px' }}>
          Send
        </button>
      </form>
    </div>
  );
}

export default MessagesPage;
