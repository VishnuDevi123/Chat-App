const express = require('express');
const router = express.Router();

module.exports = (redisClient) => {
  // POST /session/save
  router.post('/save', async (req, res) => {
    const { userId, socketId, gateway } = req.body;

    if (!userId || !socketId || !gateway) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
      const key = `session:user:${userId}`;
      await redisClient.hmset(key, {
        socketId,
        gateway,
        timestamp: Date.now()
      }); 
      await redisClient.expire(key, 3600);  // TTL = 1 hour

      console.log('Session saved:', { userId, socketId, gateway });
      res.status(200).json({ message: 'Session saved successfully' });
    } catch (error) {
      console.error('Error saving session:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
  });

  // GET /session/:userId
  router.get('/:userId', async (req, res) => {
    const { userId } = req.params;
  
    if (!userId) {
      return res.status(400).json({ error: 'Missing userId' });
    }
  
    try {
      const key = `session:user:${userId}`;
      const sessionData = await redisClient.hgetall(key);
  
      if (!sessionData || Object.keys(sessionData).length === 0) {
        return res.status(404).json({ error: 'Session not found' });
      }
  
      console.log('Session retrieved:', sessionData);
      res.status(200).json(sessionData);
    } catch (error) {
      console.error('Error retrieving session:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  // DELETE /session/:userId
  router.delete('/:userId', async (req, res) => {
    const { userId } = req.params;

    try {
      const key = `session:user:${userId}`;
      const result = await redisClient.del(key);

      if (result === 0) {
        return res.status(404).json({ error: 'Session not found or already deleted' });
      }

      console.log('Session deleted:', userId);
      res.status(200).json({ message: 'Session deleted successfully' });
    } catch (error) {
      console.error('Error deleting session:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
};