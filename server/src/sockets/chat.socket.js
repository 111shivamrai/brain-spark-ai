import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config/env.js';
import { logger } from '../config/logger.js';
import {
  getUserProfile,
  getChatHistory,
  appendChatHistory,
} from '../services/firebase.service.js';
import { analyzeSentimentAndTone } from '../services/sentiment.service.js';
import { generatePersonalizedChat } from '../services/gemini.service.js';

export const setupChatSocket = (io) => {
  // Middleware to authenticate socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      // Allow unauthenticated connection but mark socket
      socket.user = null;
      return next();
    }

    try {
      const decoded = jwt.verify(token, config.jwtSecret);
      socket.user = decoded;
      return next();
    } catch (err) {
      logger.warn(`Socket authentication failed: ${err.message}`);
      return next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id} (user: ${socket.user?.uid || 'guest'})`);

    socket.on('chat:message', async (data, ack) => {
      try {
        const uid = socket.user?.uid || data.uid;
        const messageText = data.message?.trim();

        if (!uid || !messageText) {
          if (ack) ack({ success: false, error: 'User ID and message are required.' });
          return;
        }

        // 1. Fetch user profile + chat history
        const profile = await getUserProfile(uid);
        const history = await getChatHistory(uid, 30);

        // 2. Analyze sentiment
        const sentimentInfo = analyzeSentimentAndTone(messageText);

        // 3. Save user message to Firestore
        const userMsgId = `msg_user_${uuidv4()}`;
        await appendChatHistory(uid, {
          id: userMsgId,
          role: 'user',
          content: messageText,
          timestamp: new Date().toISOString(),
          sentiment: sentimentInfo,
        });

        // Emit sentiment indicator to client immediately
        socket.emit('chat:sentiment', { sentiment: sentimentInfo });

        // 4. Stream Gemini response
        let accumulatedReply = '';
        const aiMsgId = `msg_ai_${uuidv4()}`;

        await generatePersonalizedChat({
          userProfile: profile || {},
          chatHistory: history,
          userMessage: messageText,
          sentimentInfo,
          onStreamChunk: (chunk) => {
            accumulatedReply += chunk;
            socket.emit('chat:chunk', {
              id: aiMsgId,
              chunk,
            });
          },
        });

        // 5. Save completed AI reply to Firestore
        await appendChatHistory(uid, {
          id: aiMsgId,
          role: 'assistant',
          content: accumulatedReply,
          timestamp: new Date().toISOString(),
          sentiment: { mood: 'supportive' },
        });

        socket.emit('chat:done', {
          id: aiMsgId,
          fullContent: accumulatedReply,
          sentiment: sentimentInfo,
        });

        if (ack) {
          ack({
            success: true,
            userMessageId: userMsgId,
            aiMessageId: aiMsgId,
          });
        }
      } catch (err) {
        logger.error(`Socket chat:message error: ${err.message}`);
        socket.emit('chat:error', { error: err.message });
        if (ack) ack({ success: false, error: err.message });
      }
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });
};
