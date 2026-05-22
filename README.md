# Messenger App

A real-time web messenger built with React, Node.js, Socket.io, and MongoDB.

## Features

- User registration and login
- Real-time text chats (1:1 and groups)
- Media sharing (photos, videos, audio, files)
- Message editing and deletion
- Online/offline status indicators
- Typing indicators
- Read receipts

## Tech Stack

### Frontend
- React
- Redux for state management
- Socket.io-client for real-time communication

### Backend
- Node.js
- Express.js
- Socket.io for real-time events
- MongoDB with Mongoose for data storage
- JWT for authentication
- Bcrypt for password hashing

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally on default port 27017)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies for both client and server:
   ```bash
   # Install client dependencies
   cd client
   npm install

   # Install server dependencies
   cd ../server
   npm install
   ```

3. Environment variables:
   Create a `.env` file in the `server` directory with:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/messenger
   ACCESS_TOKEN_SECRET=your_secret_key_here
   ```

4. Start MongoDB service (if not running)

5. Start the development servers:
   ```bash
   # In server directory
   npm run dev   # or: node server.js

   # In client directory (in a separate terminal)
   npm start
   ```

6. Open your browser and navigate to `http://localhost:3000`

## Project Structure

```
quark/
├── client/             # React frontend
│   ├── public/
│   └── src/
│       ├── components/ # React components
│       ├── redux/      # Redux actions and reducers
│       ├── services/   # Service files (socket, API)
│       ├── App.js
│       ├── index.js
│       └── store.js
├── server/             # Node.js backend
│   ├── .env            # Environment variables
│   ├── package.json
│   └── server.js       # Main server file
└── README.md
```

## API Endpoints

### Auth
- `POST /register` - Register a new user
- `POST /login` - Login user

### Users
- `GET /users` - Get all users (for contacts) - requires auth

### Real-time Events (Socket.io)
- `joinChat` - Join a chat room
- `leaveChat` - Leave a chat room
- `sendMessage` - Send a message
- `editMessage` - Edit a message
- `deleteMessage` - Delete a message
- `typing` - User is typing
- `stopTyping` - User stopped typing
- `updateStatus` - Update user status

## Deployment

For production, you would:
1. Build the React app: `npm run build` in client directory
2. Serve the static files from the Express server
3. Use a production-ready MongoDB host
4. Set environment variables appropriately
5. Use a process manager like PM2 for the Node.js server

## Limitations & Future Improvements

- Media file handling currently stores URLs (would need integration with file storage like AWS S3 or Cloudinary)
- Group chat creation UI not implemented
- Message search functionality
- Push notifications
- End-to-end encryption
- Video/audio calling (would require WebRTC)

## License

MIT