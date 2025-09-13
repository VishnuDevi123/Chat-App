const io = require('socket.io-client');

const socket = io('http://localhost:5050');

socket.on('connect', () => {
  console.log('User1 connected with socket:', socket.id);

  // Register user1
  socket.emit('register', { userId: 'user1' });

  // Send message after 2 seconds
  setTimeout(() => {
    socket.emit('private-message', {
      senderId: 'user1',
      receiverId: 'user2',
      message: 'Hello from user1!'
    });
  }, 2000);
});

socket.on('private-message', (data) => {
  console.log('User1 received message:', data);
});