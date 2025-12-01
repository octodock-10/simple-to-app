import logger from './logger.js';

function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';

  // Log the error details
  if (process.env.NODE_ENV !== 'production') {
    logger.error(err.stack);
  } else {
    logger.error(message);
  }

  // Prepare error response
  const response = {
    success: false,
    error: {
      message,
      ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
    }
  };

  res.status(status).json(response);
}

export default errorHandler;
