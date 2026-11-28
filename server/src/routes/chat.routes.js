import { Router } from 'express';
import {
  sendMessage,
  fetchHistory,
  clearHistory,
  updateChatProfile,
} from '../controllers/chat.controller.js';
import { verifyAuth } from '../middleware/auth.js';

const router = Router();

// Protect all chat endpoints
router.use(verifyAuth);

router.post('/send', sendMessage);
router.get('/history', fetchHistory);
router.get('/history/:uid', fetchHistory);
router.delete('/clear/:uid', clearHistory);
router.put('/profile', updateChatProfile);

export default router;
