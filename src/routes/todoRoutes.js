import express from 'express';
import verifyToken from '../middleware/authMiddleware.js';
import rateLimit from '../middleware/rateLimitMiddleware.js';
import { getTodos, createTodo, getTodoById, updateTodo, deleteTodo } from '../controllers/todoController.js';

const router = express.Router();

// Apply authentication middleware to all todo routes
router.use(verifyToken);

// Rate limiting applied per route
router.get('/', rateLimit, getTodos);
router.post('/', rateLimit, createTodo);
router.get('/:id', rateLimit, getTodoById);
router.put('/:id', rateLimit, updateTodo);
router.delete('/:id', rateLimit, deleteTodo);

export default router;
