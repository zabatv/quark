import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadUser } from '../redux/userActions';
import { useNavigate, Link } from 'react-dom';
import { getSocket, initSocket } from '../services/socketService';

const ChatList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user, loading } = useSelector(state => state.user);
  const [chats, setChats] = useState([]);
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    if (isAuthenticated && user) {
      // Initialize socket connection
      const socket = initSocket(user._id);
      
      // Load user data/contacts
      dispatch(loadUser());
      
      // Fetch chats for this user (simplified)
      // In a real app, you'd make an API call to get user's chats
      const loadChats = async () => {
        try {
          const res = await fetch(`http://localhost:5000/chats/${user._id}`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
          });
          const data = await res.json();
          if (res.ok) {
            setChats(data);
          }
        } catch (err) {
          console.error('Error loading chats:', err);
        }
      };
      
      loadChats();
      
      // Load contacts
      const loadContacts = async () => {
        try {
          const res = await fetch('http://localhost:5000/users', {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
          });
          const data = await res.json();
          if (res.ok) {
            setContacts(data);
          }
        } catch (err) {
          console.error('Error loading contacts:', err);
        }
      };
      
      loadContacts();
      
      // Socket event listeners
      socket.on('receiveMessage', (message) => {
        // Update chat list with latest message
        setChats(prevChats => 
          prevChats.map(chat => 
            chat._id === message.chatId 
              ? {...chat, lastMessage: message, updatedAt: new Date()} 
              : chat
          )
        );
      });
      
      socket.on('statusUpdated', (statusData) => {
        setContacts(prevContacts =>
          contacts.map(contact =>
            contact._id === statusData.userId
              ? {...contact, status: statusData.status, lastSeen: statusData.lastSeen}
              : contact
          )
        );
      });
      
      return () => {
        // Cleanup socket listeners on unmount
        socket.off('receiveMessage');
        socket.off('statusUpdated');
      };
    }
  }, [isAuthenticated, user, dispatch]);

  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Please login</div>;

  const startChatWith = (userId) => {
    // Find or create a chat with this user
    navigate(`/chat/${userId}`);
  };

  return (
    <div className="chat-list-container">
      <header className="chat-list-header">
        <h1>Messenger</h1>
        <div className="user-info">
          <span>{user?.username}</span>
          <span className="status-indicator online"></span>
        </div>
      </header>
      
      <div className="chat-list-content">
        <div className="search-bar">
          <input type="text" placeholder="Search contacts..." />
        </div>
        
        <div className="tabs">
          <button className="active">Chats</button>
          <button>Contacts</button>
        </div>
        
        <div className="chats-section">
          {chats.length > 0 ? (
            chats.map(chat => (
              <div key={chat._id} className="chat-item" onClick={() => navigate(`/chat/${chat._id}`)}>
                <div className="chat-item-avatar">
                  {/* In real app, show user avatar */}
                  <div className="avatar-placeholder">U</div>
                </div>
                <div className="chat-item-info">
                  <h3>{chat.groupName || 'Private Chat'}</h3>
                  <p className="last-message">
                    {chat.lastMessage?.content || 'No messages yet'}
                  </p>
                  <p className="time">{new Date(chat.updatedAt || chat.createdAt).toLocaleTimeString()}</p>
                </div>
                {chat.unreadCount > 0 && (
                  <div className="unread-badge">{chat.unreadCount}</div>
                )}
              </div>
            ))
          ) : (
            <p className="empty-state">No chats yet. Start a new conversation!</p>
          )}
        </div>
        
        <div className="contacts-section">
          {contacts.map(contact => (
            <div key={contact._id} className="contact-item" onClick={() => startChatWith(contact._id)}>
              <div className="contact-item-avatar">
                <div className="avatar-placeholder">{contact.username.charAt(0).toUpperCase()}</div>
              </div>
              <div className="contact-item-info">
                <h3>{contact.username}</h3>
                <p className="status">
                  <span className={`status-indicator ${contact.status.toLowerCase()}`}></span>
                  {contact.status}
                  {contact.lastSeen && contact.status === 'offline' && (
                    <small>Last seen: {new Date(contact.lastSeen).toLocaleString()}</small>
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChatList;