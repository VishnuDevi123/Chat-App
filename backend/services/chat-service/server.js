const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const messageRoutes = require('./routes/chatRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4003;
const MONGO_URI = process.env.MONGO_URI;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Chat Service connected to MongoDB'))
.catch((err) => {
  console.error('MongoDB connection error:', err.message);
  process.exit(1); // Exit if connection fails
});

// Routes
app.use('/chat', messageRoutes);

// Health check
app.get('/health', (req, res) => {
  res.send('Chat service is running!');
});

app.listen(PORT, () => {
  console.log(`Chat service running on port ${PORT}`);
});