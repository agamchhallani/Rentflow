const logger = require('../utils/logger');

function errorHandler(err, req, res, next) {
  logger.error(`[Unhandled Error] ${req.method} ${req.originalUrl}:`, err.stack || err.message);

  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  const isProdServerErr = process.env.NODE_ENV === 'production' && statusCode >= 500;

  res.status(statusCode).json({
    success: false,
    error: err.code || 'SERVER_ERROR',
    message: isProdServerErr
      ? 'An unexpected internal error occurred.'
      : (err.message || 'An unexpected internal error occurred.'),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: 'NOT_FOUND',
    message: `Resource not found at ${req.method} ${req.originalUrl}`
  });
}

module.exports = {
  errorHandler,
  notFoundHandler
};
