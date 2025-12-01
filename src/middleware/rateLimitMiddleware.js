import logger from '../utils/logger.js';

const WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100;

// In‑memory store for tracking request counts per IP
const ipStore = new Map();

function rateLimitMiddleware(req, res, next) {
  const ip = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();

  const record = ipStore.get(ip);

  if (record) {
    // Reset the counter if the time window has passed
    if (now - record.startTime > WINDOW_MS) {
      ipStore.set(ip, { count: 1, startTime: now });
      return next();
    }

    record.count += 1;
    if (record.count > MAX_REQUESTS) {
      logger.warn(`Rate limit exceeded for IP ${ip}`);
      return res.status(429).json({ error: 'Too many requests, please try again later.' });
    }
    return next();
  }

  // First request from this IP within the window
  ipStore.set(ip, { count: 1, startTime: now });
  return next();
}

// Periodic cleanup to avoid memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [ip, record] of ipStore.entries()) {
    if (now - record.startTime > WINDOW_MS) {
      ipStore.delete(ip);
    }
  }
}, WINDOW_MS);

export default rateLimitMiddleware;
