import express from 'express';
import rateLimitMiddleware from '../middleware/rateLimitMiddleware.js';
import verifyToken from '../middleware/authMiddleware.js';
import { register, login, getProfile } from '../controllers/authController.js';

const router = express.Router();

// Register a new user
router.post('/register', rateLimitMiddleware, register);

// Login existing user
router.post('/login', rateLimitMiddleware, login);

// Logout endpoint (stateless JWT, simply respond)
router.post('/logout', verifyToken, (req, res) => {
  res.json({ message: 'Logged out' });
});

// Get authenticated user's profile
router.get('/profile', verifyToken, getProfile);

export default router;
