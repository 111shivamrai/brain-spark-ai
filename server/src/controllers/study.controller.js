import { v4 as uuidv4 } from 'uuid';
import {
  appendStudySession,
  getStudySessions,
  updateStudySessionScore,
  deleteStudySession,
} from '../services/firebase.service.js';
import { generateStudyRoomWithGemini } from '../services/gemini.service.js';
import { studyGenerateZodSchema, studyScoreZodSchema } from '../validation/schemas.js';
import { logger } from '../config/logger.js';

export const generateStudySession = async (req, res, next) => {
  try {
    const uid = req.user?.uid;
    const validated = studyGenerateZodSchema.parse(req.body);

    const studyPackage = await generateStudyRoomWithGemini(validated.topicOrNotes);
    const sessionId = `study_${uuidv4()}`;

    const savedSession = await appendStudySession(uid, {
      id: sessionId,
      topic: studyPackage.topic,
      quizScore: null,
      quiz: studyPackage.quiz,
      flashcards: studyPackage.flashcards,
      mindmap: studyPackage.mindmap,
    });

    logger.info(`AI Study Room generated for uid ${uid}: "${studyPackage.topic}"`);

    return res.status(200).json({
      success: true,
      sessionId,
      package: studyPackage,
      createdAt: savedSession.createdAt,
    });
  } catch (error) {
    next(error);
  }
};

export const fetchStudySessions = async (req, res, next) => {
  try {
    const uid = req.params.uid || req.user?.uid;
    const sessions = await getStudySessions(uid);

    return res.status(200).json({
      success: true,
      sessions: sessions.map((s) => ({
        id: s.id,
        topic: s.topic,
        quizScore: s.quizScore,
        quizCount: s.quiz?.length || 0,
        flashcardsCount: s.flashcards?.length || 0,
        branchesCount: s.mindmap?.branches?.length || 0,
        createdAt: s.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const saveQuizScore = async (req, res, next) => {
  try {
    const uid = req.user?.uid;
    const validated = studyScoreZodSchema.parse(req.body);

    const updated = await updateStudySessionScore(uid, validated.sessionId, validated.quizScore);
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: 'Study session not found.',
      });
    }

    logger.info(`Quiz score saved for session ${validated.sessionId}: ${validated.quizScore}%`);
    return res.status(200).json({
      success: true,
      message: 'Quiz score updated successfully.',
      session: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const removeStudySession = async (req, res, next) => {
  try {
    const uid = req.user?.uid;
    const sessionId = req.params.sessionId;

    await deleteStudySession(uid, sessionId);
    return res.status(200).json({
      success: true,
      message: 'Study session deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
