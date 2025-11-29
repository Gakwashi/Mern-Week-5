import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

function App() {
  const [socket, setSocket] = useState(null);
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUser, setTypingUser] = useState('');
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    const newSocket = io('http://localhost:3000');
    setSocket(newSocket);

    // Listen for messages
    newSocket.on('new-message', (data) => {
      setMessages(prev => [...prev, data]);
    });

    // Listen for user join/leave
    newSocket.on('user-joined', (user) => {
      setMessages(prev => [...prev, { 
        system: true, 
        message: `${user} joined the chat` 
      }]);
    });

    newSocket.on('user-left', (user) => {
      setMessages(prev => [...prev, { 
        system: true, 
        message: `${user} left the chat` 
      }]);
    });

    // Online users
    newSocket.on('online-users', (users) => {
      setOnlineUsers(users);
    });

    // Typing indicators
    newSocket.on('user-typing', (user) => {
      setTypingUser(user);
    });

    newSocket.on('user-stop-typing', () => {
      setTypingUser('');
    });

    return () => newSocket.close();
  }, []);

  const joinChat = () => {
    if (username.trim()) {
      socket.emit('user-join', username);
      setJoined(true);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (message.trim() && socket) {
      socket.emit('send-message', { message });
      setMessages(prev => [...prev, {
        username: 'You',
        message: message,
        timestamp: new Date()
      }]);
      setMessage('');
      socket.emit('typing-stop');
    }
  };

  const handleTyping = () => {
    if (message.trim()) {
      socket.emit('typing-start');
    } else {
      socket.emit('typing-stop');
    }
  };

  if (!joined) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h1>Simple Chat App</h1>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter your username"
          style={{ padding: '10px', margin: '10px', width: '200px' }}
        />
        <br />
        <button 
          onClick={joinChat}
          style={{ padding: '10px 20px' }}
        >
          Join Chat
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h1>Simple Chat</h1>
        <div>
          <strong>Online: {onlineUsers.length}</strong>
          <div>{onlineUsers.join(', ')}</div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ 
        height: '400px', 
        border: '1px solid #ccc', 
        padding: '10px', 
        overflowY: 'scroll',
        marginBottom: '10px'
      }}>
        {messages.map((msg, index) => (
          <div key={index} style={{ 
            marginBottom: '10px',
            color: msg.system ? 'gray' : 'black'
          }}>
            {msg.system ? (
              <em>{msg.message}</em>
            ) : (
              <>
                <strong>{msg.username}: </strong>
                {msg.message}
                <small style={{ color: 'gray', marginLeft: '10px' }}>
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </small>
              </>
            )}
          </div>
        ))}
        {typingUser && (
          <div style={{ color: 'gray', fontStyle: 'italic' }}>
            {typingUser} is typing...
          </div>
        )}
      </div>

      {/* Message Input */}
      <form onSubmit={sendMessage}>
        <input
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            handleTyping();
          }}
          placeholder="Type your message..."
          style={{ 
            width: '100%', 
            padding: '10px', 
            fontSize: '16px' 
          }}
        />
        <button 
          type="submit"
          style={{ 
            width: '100%', 
            padding: '10px', 
            marginTop: '10px',
            background: '#007bff',
            color: 'white',
            border: 'none'
          }}
        >
          Send Message
        </button>
      </form>
    </div>
  );
}

export default App;