import Sentiment from 'sentiment';
import nlp from 'compromise';
import natural from 'natural';
import { franc } from 'franc';
import { logger } from '../config/logger.js';

const sentimentAnalyzer = new Sentiment();

export const analyzeSentimentAndTone = (text) => {
  if (!text || typeof text !== 'string') {
    return {
      score: 0,
      comparative: 0,
      mood: 'neutral',
      toneGuidance: 'Balanced, professional, and clear.',
      language: 'eng',
      keyTopics: [],
    };
  }

  // Sentiment scoring
  const sentimentResult = sentimentAnalyzer.analyze(text);
  const score = sentimentResult.score;
  const comparative = sentimentResult.comparative;

  // Language detection
  const detectedLangCode = franc(text);

  // Linguistic parsing with compromise
  const doc = nlp(text);
  const keyTopics = doc.nouns().out('array').slice(0, 5);

  // Determine emotional mood
  let mood = 'neutral';
  let toneGuidance = 'Maintain an insightful, structured, and constructive tone.';

  const lower = text.toLowerCase();
  const stressedKeywords = ['stressed', 'overwhelmed', 'anxious', 'worried', 'panic', 'exhausted', 'burnout', 'failing', 'stuck', 'hard'];
  const sadKeywords = ['sad', 'depressed', 'unhappy', 'hopeless', 'crying', 'failed', 'lost', 'alone', 'hurt'];
  const motivatedKeywords = ['excited', 'ready', 'crush it', 'achieve', 'win', 'goal', 'grow', 'improve', 'learn'];

  const hasStressedWord = stressedKeywords.some((w) => lower.includes(w));
  const hasSadWord = sadKeywords.some((w) => lower.includes(w));
  const hasMotivatedWord = motivatedKeywords.some((w) => lower.includes(w));

  if (score < -2 || hasSadWord || hasStressedWord) {
    if (hasStressedWord) {
      mood = 'stressed';
      toneGuidance = 'The user is feeling stressed or overwhelmed. Respond with extra empathy, calm clarity, reassurance, and break action items down into small, manageable, stress-free micro-steps.';
    } else {
      mood = 'sad';
      toneGuidance = 'The user is feeling down or discouraged. Adopt a supportive, compassionate, uplifting, and understanding tone, offering thoughtful perspective and emotional encouragement before practical advice.';
    }
  } else if (score > 2 || hasMotivatedWord) {
    mood = 'motivated';
    toneGuidance = 'The user is feeling motivated, positive, or ambitious. Match their high energy with enthusiastic, empowering, high-impact tactical strategies and celebration of their drive.';
  } else if (text.includes('?')) {
    mood = 'curious';
    toneGuidance = 'The user is curious and inquiring. Deliver deep, precise, first-principles explanations accompanied by practical real-world examples.';
  }

  return {
    score,
    comparative,
    mood,
    toneGuidance,
    language: detectedLangCode,
    keyTopics,
  };
};
