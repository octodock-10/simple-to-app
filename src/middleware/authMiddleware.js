import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import logger from '../utils/logger.js';
import { createError } from '../utils/errorHandler.js';

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers['Authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(createError(401, 'Authorization token missing'));
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return next(createError(401, 'User not found'));
    }
    req.user = user;
    next();
  } catch (err) {
    logger.error('Authentication error:', err);
    return next(createError(401, 'Invalid or expired token'));
  }
};

export default verifyToken;
