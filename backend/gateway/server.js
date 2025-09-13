const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const Redis = require('ioredis');
const dotenv = require('dotenv');
const cors = require('cors');
const axios = require('axios');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: 'http://localhost:5173', // your React frontend dev server
    methods: ['GET', 'POST'],
    credentials: true
  }
});

const PORT = process.env.PORT || 5050;
const redis = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379');

const AUTH_SERVICE_URL = 'http://localhost:4002';
const SESSION_SERVICE_URL = 'http://localhost:4001';

app.use(cors());
app.use(express.json());

// ========================
// AUTH ROUTES
// ========================
app.post('/auth/register', async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/auth/register`, req.body);
    res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Register error via gateway:', err.response?.data || err.message);
    res.status(err.response?.status || 500).json(err.response?.data || { error: 'Gateway error' });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/auth/login`, req.body);
    res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Login error via gateway:', err.response?.data || err.message);
    res.status(err.response?.status || 500).json(err.response?.data || { error: 'Gateway error' });
  }
});

app.get('/auth/protected', async (req, res) => {
  try {
    const response = await axios.get(`${AUTH_SERVICE_URL}/auth/protected`, {
      headers: { Authorization: req.headers.authorization }
    });
    res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Protected route error via gateway:', err.response?.data || err.message);
    res.status(err.response?.status || 500).json(err.response?.data || { error: 'Gateway error' });
  }
});

// ========================
// SESSION ROUTES
// ========================
app.post('/session/save', async (req, res) => {
  try {
    const response = await axios.post(`${SESSION_SERVICE_URL}/session/save`, req.body);
    res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Save session error via gateway:', err.response?.data || err.message);
    res.status(err.response?.status || 500).json(err.response?.data || { error: 'Gateway error' });
  }
});

app.get('/session/:userId', async (req, res) => {
  try {
    const response = await axios.get(`${SESSION_SERVICE_URL}/session/${req.params.userId}`);
    res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Get session error via gateway:', err.response?.data || err.message);
    res.status(err.response?.status || 500).json(err.response?.data || { error: 'Gateway error' });
  }
});

app.delete('/session/:userId', async (req, res) => {
  try {
    const response = await axios.delete(`${SESSION_SERVICE_URL}/session/${req.params.userId}`);
    res.status(response.status).json(response.data);
  } catch (err) {
    console.error('Delete session error via gateway:', err.response?.data || err.message);
    res.status(err.response?.status || 500).json(err.response?.data || { error: 'Gateway error' });
  }
});

// ========================
// SOCKET.IO – One-to-One Messaging
// ========================
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // Client must emit this to register their userId with this socket
  socket.on('register', async ({ userId }) => {
    if (!userId) return;

    try {
      await axios.post(`${SESSION_SERVICE_URL}/session/save`, {
        userId,
        socketId: socket.id,
        gateway: 'gateway-1' // optional, for scaling
      });
      console.log(`User ${userId} registered with socket ${socket.id}`);
    } catch (err) {
      console.error(`Failed to save session for user ${userId}:`, err.message);
    }
  });

  // One-to-one private messaging
  socket.on('private-message', async ({ senderId, receiverId, message }) => {
    if (!senderId || !receiverId || !message) return;

    try {
      const res = await axios.get(`${SESSION_SERVICE_URL}/session/${receiverId}`);
      const receiverSocketId = res.data.socketId;

      if (receiverSocketId) {
        io.to(receiverSocketId).emit('private-message', {
          senderId,
          message,
          timestamp: Date.now()
        });
        console.log(`Delivered message from ${senderId} to ${receiverId}`);
      } else {
        console.log(`Receiver ${receiverId} is not connected`);
      }
    } catch (err) {
      console.error(`Error delivering message from ${senderId} to ${receiverId}:`, err.message);
    }
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
    // Optional: remove session or handle cleanup
  });
});

// ========================
// HEALTH CHECK + 404
// ========================
app.get('/health', (req, res) => {
  res.send('Gateway is running!');
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

server.listen(PORT, () => {
  console.log(`Gateway server running on port ${PORT}`);
});