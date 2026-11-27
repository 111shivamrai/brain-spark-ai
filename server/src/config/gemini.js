import { GoogleGenerativeAI } from '@google/generative-ai';
import pRetry from 'p-retry';
import PQueue from 'p-queue';
import { config } from './env.js';
import { logger } from './logger.js';

// Queue to limit concurrent calls to Gemini to avoid rate limits
export const geminiQueue = new PQueue({ concurrency: 5 });

let genAI = null;
if (config.gemini.apiKey) {
  genAI = new GoogleGenerativeAI(config.gemini.apiKey);
  logger.info('Gemini API initialized with provided API key.');
} else {
  logger.warn('GEMINI_API_KEY is not set. Real Gemini API calls will require GEMINI_API_KEY in .env.');
}

export const getGeminiClient = () => {
  if (!config.gemini.apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment variables.');
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(config.gemini.apiKey);
  }
  return genAI;
};

/**
 * Timeout helper to enforce 30 seconds limit on Gemini API calls
 */
const withTimeout = (promise, ms = 30000) => {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Gemini API call timed out after ${ms / 1000} seconds`));
    }, ms);
  });

  return Promise.race([
    promise.finally(() => clearTimeout(timer)),
    timeoutPromise,
  ]);
};

/**
 * Execute a Gemini call with p-queue concurrency, p-retry (3 attempts), and 30s timeout
 */
export const callGeminiWithRetry = async (fn, options = {}) => {
  return geminiQueue.add(() =>
    pRetry(
      async (attempt) => {
        try {
          if (attempt > 1) {
            logger.warn(`Gemini call retry attempt ${attempt}...`);
          }
          return await withTimeout(fn(), options.timeoutMs || 30000);
        } catch (error) {
          logger.error(`Gemini call failed (attempt ${attempt}): ${error.message}`);
          throw error;
        }
      },
      {
        retries: 3,
        minTimeout: 1000,
        maxTimeout: 5000,
        factor: 2,
        onFailedAttempt: (error) => {
          logger.warn(`Gemini attempt ${error.attemptNumber} failed. ${error.retriesLeft} retries left.`);
        },
      }
    )
  );
};

/**
 * Clean and parse JSON from Gemini's response (handles markdown code fences)
 */
export const cleanAndParseJSON = (text) => {
  if (!text) throw new Error('Empty response from model');

  let cleaned = text.trim();
  // Remove markdown code fence if present
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/```\s*$/, '').trim();
  }

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    // Attempt to extract json object between first '{' and last '}'
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const slice = cleaned.substring(firstBrace, lastBrace + 1);
      return JSON.parse(slice);
    }
    throw new Error(`Failed to parse valid JSON from Gemini output: ${err.message}. Raw text preview: ${cleaned.substring(0, 150)}...`);
  }
};
