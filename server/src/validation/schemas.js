import { z } from 'zod';
import Joi from 'joi';

// ==========================================
// ZOD SCHEMAS
// ==========================================

export const signupZodSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters long'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  profession: z.string().optional().default('Professional / Learner'),
  goals: z.string().optional().default('Master AI tools and boost productivity'),
  interests: z.string().optional().default('Technology, Learning, Innovation'),
});

export const signinZodSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const googleAuthZodSchema = z.object({
  idToken: z.string().optional(),
  email: z.string().email('Invalid email address'),
  name: z.string().min(1, 'Name is required'),
  photoUrl: z.string().optional(),
  uid: z.string().optional(),
});

export const forgotPasswordZodSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const updateProfileZodSchema = z.object({
  name: z.string().min(2).optional(),
  profession: z.string().optional(),
  goals: z.string().optional(),
  interests: z.string().optional(),
});

export const chatMessageZodSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(5000, 'Message too long'),
  uid: z.string().optional(),
});

export const paperAnalyzeZodSchema = z.object({
  paperId: z.string().min(1, 'Paper ID is required'),
});

export const paperAskZodSchema = z.object({
  paperId: z.string().min(1, 'Paper ID is required'),
  question: z.string().min(3, 'Question must be at least 3 characters long'),
});

export const contentGenerateZodSchema = z.object({
  type: z.enum([
    'code',
    'youtube_script',
    'blog_post',
    'linkedin_post',
    'cold_email',
    'social_caption',
    'short_story',
    'product_description',
    'resume_cover_letter',
    'ad_copy',
  ]),
  topic: z.string().min(2, 'Topic is required'),
  tone: z.enum(['professional', 'casual', 'funny', 'inspiring', 'persuasive']).default('professional'),
  audience: z.string().optional().default('General Audience'),
  length: z.enum(['short', 'medium', 'long']).default('medium'),
  language: z.string().optional().default('JavaScript / Python'),
});

export const studyGenerateZodSchema = z.object({
  topicOrNotes: z.string().min(3, 'Please provide a topic or notes with at least 3 characters'),
});

export const studyScoreZodSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  quizScore: z.number().min(0).max(100),
});

// ==========================================
// JOI SCHEMAS (Complementary validation)
// ==========================================

export const joiSignupSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  profession: Joi.string().allow('', null).default('Professional'),
  goals: Joi.string().allow('', null).default('Learn & Build'),
  interests: Joi.string().allow('', null).default('Technology'),
});

export const joiSigninSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});
