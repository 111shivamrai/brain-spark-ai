import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config/env.js';
import { logger } from '../config/logger.js';
import {
  createUserProfile,
  getUserProfile,
  getUserByEmail,
  updateUserProfile,
} from '../services/firebase.service.js';
import {
  signupZodSchema,
  signinZodSchema,
  googleAuthZodSchema,
  forgotPasswordZodSchema,
  updateProfileZodSchema,
} from '../validation/schemas.js';

const generateToken = (user) => {
  return jwt.sign(
    {
      uid: user.uid,
      email: user.email,
      name: user.name,
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
};

export const signup = async (req, res, next) => {
  try {
    const validated = signupZodSchema.parse(req.body);

    const existingUser = await getUserByEmail(validated.email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'An account with this email address already exists.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(validated.password, salt);
    const uid = `user_${uuidv4()}`;

    const profile = await createUserProfile(uid, {
      name: validated.name,
      email: validated.email,
      passwordHash,
      profession: validated.profession,
      goals: validated.goals,
      interests: validated.interests,
    });

    const token = generateToken(profile);

    // Exclude password hash from response
    const { passwordHash: _, ...safeProfile } = profile;

    logger.info(`User registered successfully: ${validated.email} (${uid})`);
    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: safeProfile,
    });
  } catch (error) {
    next(error);
  }
};

export const signin = async (req, res, next) => {
  try {
    const validated = signinZodSchema.parse(req.body);

    const user = await getUserByEmail(validated.email);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password credentials.',
      });
    }

    if (user.passwordHash) {
      const isMatch = await bcrypt.compare(validated.password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          error: 'Invalid email or password credentials.',
        });
      }
    }

    const token = generateToken(user);
    const { passwordHash: _, ...safeProfile } = user;

    logger.info(`User logged in: ${validated.email} (${user.uid})`);
    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      token,
      user: safeProfile,
    });
  } catch (error) {
    next(error);
  }
};

export const googleAuth = async (req, res, next) => {
  try {
    const validated = googleAuthZodSchema.parse(req.body);

    let user = await getUserByEmail(validated.email);
    if (!user) {
      const uid = validated.uid || `google_${uuidv4()}`;
      user = await createUserProfile(uid, {
        name: validated.name,
        email: validated.email,
        profession: 'Professional / Tech Creator',
        goals: 'Harness AI for research, coding, and creative synthesis',
        interests: 'Artificial Intelligence, Science, Productivity',
      });
      logger.info(`Google OAuth: New user profile created for ${validated.email}`);
    } else {
      logger.info(`Google OAuth: Existing user signed in: ${validated.email}`);
    }

    const token = generateToken(user);
    const { passwordHash: _, ...safeProfile } = user;

    return res.status(200).json({
      success: true,
      message: 'Google authentication successful.',
      token,
      user: safeProfile,
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const validated = forgotPasswordZodSchema.parse(req.body);
    const user = await getUserByEmail(validated.email);

    // Always return success for security (prevents user enumeration)
    return res.status(200).json({
      success: true,
      message: 'If an account with that email exists, password reset instructions have been dispatched.',
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const uid = req.user.uid;
    const user = await getUserProfile(uid);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User profile not found.',
      });
    }

    const { passwordHash: _, ...safeProfile } = user;
    return res.status(200).json({
      success: true,
      user: safeProfile,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const uid = req.user.uid;
    const validated = updateProfileZodSchema.parse(req.body);

    const updatedUser = await updateUserProfile(uid, validated);
    const { passwordHash: _, ...safeProfile } = updatedUser;

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: safeProfile,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};
