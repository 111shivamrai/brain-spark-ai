import { logger } from '../config/logger.js';

export const errorHandler = (err, req, res, next) => {
  if (err.name === 'ZodError' || err.errors) {
    const message = err.errors?.[0]?.message || 'Validation error';
    return res.status(400).json({
      success: false,
      error: message,
      details: err.errors,
    });
  }

  const statusCode = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  logger.error(`[${req.method} ${req.url}] ${statusCode} - ${message}`, {
    stack: err.stack,
    ip: req.ip,
  });

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
