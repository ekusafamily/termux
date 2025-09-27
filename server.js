const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

// Store users and messages
let users = [];
let messages = [];

// Handle connections
io.on('connection', (socket) => {
  let currentUser = '';

  // New user
  socket.on('new user', (username) => {
    currentUser = username;
    users.push(username);
    io.emit('user list', users);
    socket.emit('chat history', messages);
  });

  // Incoming message
  socket.on('chat message', (msg) => {
    messages.push(msg);
    if (messages.length > 100) messages.shift(); // Keep last 100
    io.emit('chat message', msg);
  });

  // Typing indicator
  socket.on('typing', (name) => {
    socket.broadcast.emit('typing', name);
  });

  // Disconnect
  socket.on('disconnect', () => {
    if (currentUser) {
      users = users.filter(u => u !== currentUser);
      io.emit('user list', users);
    }
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});