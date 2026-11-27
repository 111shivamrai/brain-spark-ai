import { Router } from 'express';
import {
  signup,
  signin,
  googleAuth,
  forgotPassword,
  getMe,
  updateProfile,
  logout,
} from '../controllers/auth.controller.js';
import { verifyAuth } from '../middleware/auth.js';

const router = Router();

// Public routes
router.post('/signup', signup);
router.post('/signin', signin);
router.post('/google', googleAuth);
router.post('/forgot-password', forgotPassword);

// Protected routes
router.get('/me', verifyAuth, getMe);
router.put('/profile', verifyAuth, updateProfile);
router.post('/logout', verifyAuth, logout);

export default router;
