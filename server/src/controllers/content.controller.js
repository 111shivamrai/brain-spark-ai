import { v4 as uuidv4 } from 'uuid';
import {
  appendSavedContent,
  getSavedContent,
  deleteSavedContent,
} from '../services/firebase.service.js';
import {
  CONTENT_TYPES,
  calculateContentMetrics,
} from '../services/content.service.js';
import { generateContentWithGemini } from '../services/gemini.service.js';
import { contentGenerateZodSchema } from '../validation/schemas.js';
import { logger } from '../config/logger.js';

export const getContentTypes = (req, res) => {
  return res.status(200).json({
    success: true,
    types: CONTENT_TYPES,
  });
};

export const generateContent = async (req, res, next) => {
  try {
    const uid = req.user?.uid;
    const validated = contentGenerateZodSchema.parse(req.body);

    const generatedText = await generateContentWithGemini(validated);
    const metrics = calculateContentMetrics(generatedText);
    const contentId = `content_${uuidv4()}`;

    const savedItem = await appendSavedContent(uid, {
      id: contentId,
      type: validated.type,
      topic: validated.topic,
      tone: validated.tone,
      audience: validated.audience,
      length: validated.length,
      output: generatedText,
    });

    logger.info(`ContentForge generated [${validated.type}] for uid ${uid}`);

    return res.status(200).json({
      success: true,
      content: {
        id: contentId,
        type: validated.type,
        topic: validated.topic,
        tone: validated.tone,
        audience: validated.audience,
        length: validated.length,
        output: generatedText,
        metrics,
        createdAt: savedItem.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const fetchSavedContent = async (req, res, next) => {
  try {
    const uid = req.params.uid || req.user?.uid;
    const items = await getSavedContent(uid);

    return res.status(200).json({
      success: true,
      items: items.map((item) => ({
        ...item,
        metrics: calculateContentMetrics(item.output),
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteContent = async (req, res, next) => {
  try {
    const uid = req.user?.uid;
    const contentId = req.params.contentId;

    await deleteSavedContent(uid, contentId);
    return res.status(200).json({
      success: true,
      message: 'Content removed from library.',
    });
  } catch (error) {
    next(error);
  }
};

export const regenerateContent = async (req, res, next) => {
  try {
    const uid = req.user?.uid;
    const contentId = req.params.contentId;
    const validated = contentGenerateZodSchema.parse(req.body);

    const regeneratedText = await generateContentWithGemini(validated);
    const metrics = calculateContentMetrics(regeneratedText);

    // Save as new generation
    const newContentId = `content_${uuidv4()}`;
    await appendSavedContent(uid, {
      id: newContentId,
      type: validated.type,
      topic: validated.topic,
      tone: validated.tone,
      audience: validated.audience,
      length: validated.length,
      output: regeneratedText,
    });

    return res.status(200).json({
      success: true,
      content: {
        id: newContentId,
        originalId: contentId,
        type: validated.type,
        topic: validated.topic,
        tone: validated.tone,
        output: regeneratedText,
        metrics,
      },
    });
  } catch (error) {
    next(error);
  }
};
