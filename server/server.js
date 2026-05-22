const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(express.json());

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/messenger', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.log(err));

// User schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  status: { type: String, default: 'online' },
  lastSeen: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Message schema
const messageSchema = new mongoose.Schema({
  chatId: { type: String, required: true },
  senderId: { type: String, required: true },
  content: { type: String },
  type: { type: String, enum: ['text', 'image', 'video', 'audio', 'file'], default: 'text' },
  url: { type: String }, // for media files
  timestamp: { type: Date, default: Date.now },
  edited: { type: Boolean, default: false },
  deleted: { type: Boolean, default: false }
});

const Message = mongoose.model('Message', messageSchema);

// Chat schema (for 1:1 and group chats)
const chatSchema = new mongoose.Schema({
  participants: [{ type: String }], // userIds
  isGroup: { type: Boolean, default: false },
  groupName: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const Chat = mongoose.model('Chat', chatSchema);

// Middleware for auth
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET || 'secret', (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Register endpoint
app.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, password: hashedPassword });
    await user.save();
    const token = jwt.sign({ userId: user._id }, process.env.ACCESS_TOKEN_SECRET || 'secret', { expiresIn: '1h' });
    res.status(201).json({ token, userId: user._id, username: user.username });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Login endpoint
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: 'User not found' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign({ userId: user._id }, process.env.ACCESS_TOKEN_SECRET || 'secret', { expiresIn: '1h' });
    res.json({ token, userId: user._id, username: user.username });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get users (for contacts)
app.get('/users', authenticateToken, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.userId } }, 'username status lastSeen');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Socket.IO connection
io.on('connection', (socket) => {
  console.log('New client connected');

  // Join chat room
  socket.on('joinChat', (chatId) => {
    socket.join(chatId);
    console.log(`User joined chat: ${chatId}`);
  });

  // Leave chat room
  socket.on('leaveChat', (chatId) => {
    socket.leave(chatId);
    console.log(`User left chat: ${chatId}`);
  });

  // Send message
  socket.on('sendMessage', async (messageData) => {
    try {
      const { chatId, senderId, content, type, url } = messageData;
      const message = new Message({ chatId, senderId, content, type, url });
      await message.save();

      // Emit to all in the chat room
      io.to(chatId).emit('receiveMessage', {
        _id: message._id,
        chatId: message.chatId,
        senderId: message.senderId,
        content: message.content,
        type: message.type,
        url: message.url,
        timestamp: message.timestamp,
        edited: message.edited,
        deleted: message.deleted
      });
    } catch (err) {
      console.error('Error sending message:', err);
    }
  });

  // Edit message
  socket.on('editMessage', async (messageId, newContent) => {
    try {
      const message = await Message.findByIdAndUpdate(messageId, { content: newContent, edited: true }, { new: true });
      if (message) {
        io.to(message.chatId).emit('messageEdited', {
          _id: message._id,
          content: message.content,
          edited: message.edited
        });
      }
    } catch (err) {
      console.error('Error editing message:', err);
    }
  });

  // Delete message
  socket.on('deleteMessage', async (messageId) => {
    try {
      const message = await Message.findByIdAndUpdate(messageId, { deleted: true }, { new: true });
      if (message) {
        io.to(message.chatId).emit('messageDeleted', {
          _id: message._id,
          deleted: message.deleted
        });
      }
    } catch (err) {
      console.error('Error deleting message:', err);
    }
  });

  // Typing indicator
  socket.on('typing', (chatId, userId) => {
    socket.to(chatId).emit('typing', { userId, chatId });
  });

  // Stop typing
  socket.on('stopTyping', (chatId, userId) => {
    socket.to(chatId).emit('stopTyping', { userId, chatId });
  });

  // Update user status
  socket.on('updateStatus', async (userId, status) => {
    try {
      await User.findByIdAndUpdate(userId, { status, lastSeen: new Date() });
      socket.broadcast.emit('statusUpdated', { userId, status, lastSeen: new Date() });
    } catch (err) {
      console.error('Error updating status:', err);
    }
  });

  // Disconnect
  socket.on('disconnect', async () => {
    console.log('Client disconnected');
    // Optionally set user as offline
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));