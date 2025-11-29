import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Store online users
const onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // User joins with username
  socket.on('user-join', (username) => {
    onlineUsers.set(socket.id, username);
    socket.broadcast.emit('user-joined', username);
    io.emit('online-users', Array.from(onlineUsers.values()));
  });

  // Handle chat messages
  socket.on('send-message', (data) => {
    socket.broadcast.emit('new-message', {
      username: onlineUsers.get(socket.id),
      message: data.message,
      timestamp: new Date()
    });
  });

  // Typing indicators
  socket.on('typing-start', () => {
    socket.broadcast.emit('user-typing', onlineUsers.get(socket.id));
  });

  socket.on('typing-stop', () => {
    socket.broadcast.emit('user-stop-typing');
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const username = onlineUsers.get(socket.id);
    onlineUsers.delete(socket.id);
    socket.broadcast.emit('user-left', username);
    io.emit('online-users', Array.from(onlineUsers.values()));
  });
});

server.listen(3000, () => {
  console.log('Chat server running on port 3000');
});