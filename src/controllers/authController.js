import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import logger from '../utils/logger.js';

const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'secret';
  return jwt.sign({ id: userId }, secret, { expiresIn: '1h' });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      const err = new Error('Name, email and password are required');
      err.status = 400;
      throw err;
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const err = new Error('User with this email already exists');
      err.status = 409;
      throw err;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashedPassword });
    const token = generateToken(user._id);

    logger.info(`User registered: ${email}`);
    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    logger.error('Registration error:', error);
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      const err = new Error('Email and password are required');
      err.status = 400;
      throw err;
    }

    const user = await User.findOne({ email });
    if (!user) {
      const err = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const err = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }

    const token = generateToken(user._id);
    logger.info(`User logged in: ${email}`);
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    logger.error('Login error:', error);
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    // Assuming authMiddleware attaches the user id to req.user
    const userId = req.user?.id;
    if (!userId) {
      const err = new Error('User not authenticated');
      err.status = 401;
      throw err;
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      const err = new Error('User not found');
      err.status = 404;
      throw err;
    }

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    next(error);
  }
};
