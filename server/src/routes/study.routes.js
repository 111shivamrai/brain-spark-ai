import { Router } from 'express';
import {
  generateStudySession,
  fetchStudySessions,
  saveQuizScore,
  removeStudySession,
} from '../controllers/study.controller.js';
import { verifyAuth } from '../middleware/auth.js';

const router = Router();

// Protect all study room endpoints
router.use(verifyAuth);

router.post('/generate', generateStudySession);
router.get('/sessions/:uid', fetchStudySessions);
router.post('/score', saveQuizScore);
router.delete('/:sessionId', removeStudySession);

export default router;
