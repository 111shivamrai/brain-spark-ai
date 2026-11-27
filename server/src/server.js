import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';

import { config } from './config/env.js';
import { logger } from './config/logger.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRouter from './routes/auth.routes.js';
import chatRouter from './routes/chat.routes.js';
import paperRouter from './routes/paper.routes.js';
import contentRouter from './routes/content.routes.js';
import studyRouter from './routes/study.routes.js';
import { setupChatSocket } from './sockets/chat.socket.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

setupChatSocket(io);

// Security & Utility Middlewares
app.use(helmet({
  crossOriginResourcePolicy: false,
}));
app.use(cors({
  origin: '*',
  credentials: true,
}));
app.use(morgan('combined', {
  stream: {
    write: (msg) => logger.info(msg.trim()),
  },
}));
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

app.use(
  session({
    secret: config.jwtSecret,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: config.nodeEnv === 'production', maxAge: 24 * 60 * 60 * 1000 },
  })
);

// Apply Rate Limiter to all API routes
app.use('/api', apiRateLimiter);

// Serve static uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'BrainSpark AI Platform API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    geminiConfigured: Boolean(config.gemini.apiKey),
    firebaseConfigured: Boolean(config.firebase.projectId),
  });
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/chat', chatRouter);
app.use('/api/paper', paperRouter);
app.use('/api/content', contentRouter);
app.use('/api/study', studyRouter);

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use(errorHandler);

// Start Server
if (process.env.NODE_ENV !== 'test') {
  server.listen(config.port, () => {
    logger.info(`⚡ BrainSpark AI Backend running on port ${config.port} [${config.nodeEnv}]`);
    logger.info(`Health check available at http://localhost:${config.port}/api/health`);
  });
}

export { app, server, io };
