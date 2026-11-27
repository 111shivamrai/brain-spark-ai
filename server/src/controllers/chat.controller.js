import { v4 as uuidv4 } from 'uuid';
import {
  getUserProfile,
  getChatHistory,
  appendChatHistory,
  clearChatHistory,
  updateUserProfile,
} from '../services/firebase.service.js';
import { analyzeSentimentAndTone } from '../services/sentiment.service.js';
import { generatePersonalizedChat } from '../services/gemini.service.js';
import { chatMessageZodSchema, updateProfileZodSchema } from '../validation/schemas.js';
import { logger } from '../config/logger.js';

export const sendMessage = async (req, res, next) => {
  try {
    const validated = chatMessageZodSchema.parse(req.body);
    const uid = req.user?.uid || validated.uid;

    if (!uid) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required to process personalized chat.',
      });
    }

    // 1. Fetch user profile and past 30 messages
    const profile = await getUserProfile(uid);
    const history = await getChatHistory(uid, 30);

    // 2. Perform sentiment & emotional tone analysis
    const sentimentInfo = analyzeSentimentAndTone(validated.message);

    // 3. Save user message to Firestore
    const userMsgId = `msg_user_${uuidv4()}`;
    await appendChatHistory(uid, {
      id: userMsgId,
      role: 'user',
      content: validated.message,
      timestamp: new Date().toISOString(),
      sentiment: sentimentInfo,
    });

    // 4. Generate personalized Gemini response
    const replyText = await generatePersonalizedChat({
      userProfile: profile || {},
      chatHistory: history,
      userMessage: validated.message,
      sentimentInfo,
    });

    // 5. Save assistant reply to Firestore
    const aiMsgId = `msg_ai_${uuidv4()}`;
    await appendChatHistory(uid, {
      id: aiMsgId,
      role: 'assistant',
      content: replyText,
      timestamp: new Date().toISOString(),
      sentiment: { mood: 'supportive' },
    });

    logger.info(`MindChat response generated for uid ${uid} (mood: ${sentimentInfo.mood})`);

    return res.status(200).json({
      success: true,
      reply: replyText,
      sentiment: sentimentInfo,
      userMessageId: userMsgId,
      aiMessageId: aiMsgId,
    });
  } catch (error) {
    next(error);
  }
};

export const fetchHistory = async (req, res, next) => {
  try {
    const uid = req.params.uid || req.user?.uid;
    if (!uid) {
      return res.status(400).json({ success: false, error: 'UID is required.' });
    }

    const history = await getChatHistory(uid, 100);
    return res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    next(error);
  }
};

export const clearHistory = async (req, res, next) => {
  try {
    const uid = req.params.uid || req.user?.uid;
    if (!uid) {
      return res.status(400).json({ success: false, error: 'UID is required.' });
    }

    await clearChatHistory(uid);
    logger.info(`MindChat history cleared for uid ${uid}`);
    return res.status(200).json({
      success: true,
      message: 'Chat history cleared successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const updateChatProfile = async (req, res, next) => {
  try {
    const uid = req.user?.uid;
    const validated = updateProfileZodSchema.parse(req.body);

    const updated = await updateUserProfile(uid, validated);
    return res.status(200).json({
      success: true,
      message: 'Advisor profile preferences updated.',
      profile: updated,
    });
  } catch (error) {
    next(error);
  }
};
