const express = require('express');
const Redis = require('ioredis');
const sessionRoutes = require('./routes/sessionRoutes.js');

const app = express();
const PORT = process.env.PORT || 4001;

const redis = new Redis(process.env.REDIS_URL || 'redis://127.0.1:6379');

// Connecting to the redis client
redis.on('connect', () => {
    console.log('Connected to Redis');
});

// error handling for redis
redis.on('error', (err) => {    
    console.error('Redis error:', err);
});

//Middleware to parse the JSON
app.use(express.json());

// ✅ Mount routes BEFORE listen
app.use('/session', sessionRoutes(redis));

app.get('/', async (req , res) => {
    await redis.set('key', 'value');
    const value = await redis.get('key');
    res.send(`Value from Redis: ${value}`);
});

// ✅ Now start the server
app.listen(PORT, async () => {
    console.log(`Server is running on port ${PORT}`);
});