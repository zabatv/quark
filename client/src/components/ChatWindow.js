import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { getSocket, initSocket, disconnectSocket } from '../services/socketService';
import { loadMessages } from '../redux/chatActions';

const ChatWindow = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector(state => state.user);
  const { messages, loading, error } = useSelector(state => state.chat);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate('/login');
      return;
    }

    // Initialize socket connection
    const socket = initSocket(user._id);
    
    // Join the chat room
    socket.emit('joinChat', chatId);
    
    // Load messages for this chat
    dispatch(loadMessages(chatId));
    
    // Listen for incoming messages
    socket.on('receiveMessage', (message) => {
      dispatch({ type: 'ADD_MESSAGE', payload: message });
    });
    
    // Listen for message edited
    socket.on('messageEdited', (data) => {
      dispatch({ type: 'EDIT_MESSAGE', payload: data });
    });
    
    // Listen for message deleted
    socket.on('messageDeleted', (data) => {
      dispatch({ type: 'DELETE_MESSAGE', payload: data._id });
    });
    
    // Listen for typing indicators
    socket.on('typing', (data) => {
      // Show typing indicator for user
      // We'll implement this in the UI
    });
    
    socket.on('stopTyping', (data) => {
      // Hide typing indicator
    });
    
    // Scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    
    return () => {
      socket.emit('leaveChat', chatId);
      socket.off('receiveMessage');
      socket.off('messageEdited');
      socket.off('messageDeleted');
      socket.off('typing');
      socket.off('stopTyping');
      // Note: We don't disconnect the socket entirely because it might be used by other components
      // Instead, we just remove listeners. The socket is managed by the socketService.
    };
  }, [isAuthenticated, user, chatId, dispatch, navigate]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (inputValue.trim() === '') return;
    
    const socket = getSocket();
    if (socket) {
      socket.emit('sendMessage', {
        chatId,
        senderId: user._id,
        content: inputValue
      });
      setInputValue('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(e);
    }
  };

  const handleEdit = async (messageId, newContent) => {
    const socket = getSocket();
    if (socket) {
      socket.emit('editMessage', messageId, newContent);
    }
  };

  const handleDelete = async (messageId) => {
    const socket = getSocket();
    if (socket) {
      socket.emit('deleteMessage', messageId);
    }
  };

  if (loading) return <div>Loading messages...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="chat-window-container">
      <header className="chat-window-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ← Back
        </button>
        <div className="chat-info">
          <h2>Chat Title</h2>
          <div className="chat-status">
            <span className="status-indicator"></span>
            <span>Online</span>
          </div>
        </div>
      </header>
      
      <div className="chat-messages">
        {messages.map(message => (
          <div key={message._id} className={`message ${message.senderId === user._id ? 'sent' : 'received'}`}>
            <div className="message-content">
              {message.content}
              {message.edited && <span className="edited-label">(edited)</span>}
            </div>
            <div className="message-meta">
              <span className="timestamp">{new Date(message.timestamp).toLocaleTimeString()}</span>
              {!message.deleted && (
                <div className="message-actions">
                  <button onClick={() => handleEdit(message._id, prompt('Edit message:', message.content))}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(message._id)}>
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <form className="chat-input-form" onSubmit={sendMessage}>
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          rows={1}
          maxRows={5}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default ChatWindow;