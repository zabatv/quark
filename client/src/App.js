import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import ChatList from './components/ChatList';
import ChatWindow from './components/ChatWindow';
import { useSelector } from 'react-redux';

function App() {
  const { isAuthenticated } = useSelector(state => state.user);

  return (
    <Router>
      <div className="App">
        <Routes>
          {!isAuthenticated ? (
            <>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<Navigate to="/login" replace />} />
            </>
          ) : (
            <>
              <Route path="/chat/:chatId" element={<ChatWindow />} />
              <Route path="/" element={<ChatList />} />
            </>
          )}
        </Routes>
      </div>
    </Router>
  );
}

export default App;