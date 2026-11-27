import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { logger } from '../config/logger.js';

export const verifyAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized: Authentication token is required.',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized: Bearer token is missing.',
      });
    }

    try {
      const decoded = jwt.verify(token, config.jwtSecret);
      req.user = decoded;
      return next();
    } catch (err) {
      logger.warn(`JWT verification failed: ${err.message}`);
      return res.status(401).json({
        success: false,
        error: 'Unauthorized: Invalid or expired token.',
      });
    }
  } catch (err) {
    logger.error(`Auth middleware exception: ${err.message}`);
    return res.status(500).json({
      success: false,
      error: 'Internal authentication error.',
    });
  }
};
