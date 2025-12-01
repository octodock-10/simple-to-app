import Todo from '../models/Todo.js';
import logger from '../utils/logger.js';

/**
 * Get all todos for the authenticated user.
 */
export const getTodos = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const todos = await Todo.find({ user: userId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: todos });
  } catch (err) {
    logger.error('Error fetching todos:', err);
    next(err);
  }
};

/**
 * Get a single todo by ID for the authenticated user.
 */
export const getTodoById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const todo = await Todo.findOne({ _id: id, user: req.user.id });
    if (!todo) {
      const error = new Error('Todo not found');
      error.status = 404;
      throw error;
    }
    res.status(200).json({ success: true, data: todo });
  } catch (err) {
    logger.error(`Error fetching todo ${req.params.id}:`, err);
    next(err);
  }
};

/**
 * Create a new todo for the authenticated user.
 */
export const createTodo = async (req, res, next) => {
  try {
    const { title, description, completed } = req.body;
    if (!title) {
      const error = new Error('Title is required');
      error.status = 400;
      throw error;
    }
    const todo = new Todo({
      title,
      description: description || '',
      completed: completed || false,
      user: req.user.id,
    });
    await todo.save();
    res.status(201).json({ success: true, data: todo });
  } catch (err) {
    logger.error('Error creating todo:', err);
    next(err);
  }
};

/**
 * Update an existing todo belonging to the authenticated user.
 */
export const updateTodo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const todo = await Todo.findOneAndUpdate(
      { _id: id, user: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!todo) {
      const error = new Error('Todo not found or not authorized');
      error.status = 404;
      throw error;
    }
    res.status(200).json({ success: true, data: todo });
  } catch (err) {
    logger.error(`Error updating todo ${req.params.id}:`, err);
    next(err);
  }
};

/**
 * Delete a todo belonging to the authenticated user.
 */
export const deleteTodo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const todo = await Todo.findOneAndDelete({ _id: id, user: req.user.id });
    if (!todo) {
      const error = new Error('Todo not found or not authorized');
      error.status = 404;
      throw error;
    }
    res.status(200).json({ success: true, message: 'Todo deleted' });
  } catch (err) {
    logger.error(`Error deleting todo ${req.params.id}:`, err);
    next(err);
  }
};

export default {
  getTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
};