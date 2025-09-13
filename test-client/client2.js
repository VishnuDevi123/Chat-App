const io = require('socket.io-client');

const socket = io('http://localhost:5050');

socket.on('connect', () => {
  console.log('User2 connected with socket:', socket.id);

  // Register user2
  socket.emit('register', { userId: 'user2' });
});

socket.on('private-message', (data) => {
  console.log('User2 received message:', data);
});