import express from 'express';
import dotenv from 'dotenv';
import connectDB from './database/mongodb.js';
import authRoutes from './routes/authRoutes.js';
import todoRoutes from './routes/todoRoutes.js';
import { errorHandler } from './utils/errorHandler.js';
import logger from './utils/logger.js';
import rateLimit from './middleware/rateLimitMiddleware.js';
import authMiddleware from './middleware/authMiddleware.js';
import cors from 'cors';
import helmet from 'helmet';

dotenv.config();

const app = express();

// Connect to the database
connectDB();

// Global middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(rateLimit);
if (typeof logger === 'function') {
  app.use(logger);
}

// Health check route
app.get('/', (req, res) => {
  res.send('Octodock API is running');
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/todos', authMiddleware, todoRoutes);

// Error handling middleware (must be after routes)
app.use(errorHandler);

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});