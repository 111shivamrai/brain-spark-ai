import { Router } from 'express';
import {
  getContentTypes,
  generateContent,
  fetchSavedContent,
  deleteContent,
  regenerateContent,
} from '../controllers/content.controller.js';
import { verifyAuth } from '../middleware/auth.js';

const router = Router();

// Publicly accessible content types metadata
router.get('/types', getContentTypes);

// Protected content generation and library management
router.use(verifyAuth);

router.post('/generate', generateContent);
router.get('/saved/:uid', fetchSavedContent);
router.delete('/:contentId', deleteContent);
router.post('/regenerate/:contentId', regenerateContent);

export default router;
