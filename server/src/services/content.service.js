import wordCount from 'word-count';
import Handlebars from 'handlebars';
import { logger } from '../config/logger.js';

export const CONTENT_TYPES = [
  { id: 'code', label: 'Code & Software Architecture', icon: 'Code' },
  { id: 'youtube_script', label: 'YouTube Video Script', icon: 'Video' },
  { id: 'blog_post', label: 'SEO Blog Post / Article', icon: 'FileText' },
  { id: 'linkedin_post', label: 'LinkedIn Viral Post', icon: 'Linkedin' },
  { id: 'cold_email', label: 'High-Converting Cold Email', icon: 'Mail' },
  { id: 'social_caption', label: 'Instagram / Twitter Caption', icon: 'Share2' },
  { id: 'short_story', label: 'Creative Short Story', icon: 'BookOpen' },
  { id: 'product_description', label: 'Product Copywriting', icon: 'ShoppingBag' },
  { id: 'resume_cover_letter', label: 'Resume & Cover Letter', icon: 'UserCheck' },
  { id: 'ad_copy', label: 'Marketing Ad Copy', icon: 'Megaphone' },
];

export const buildContentPrompt = ({ type, topic, tone, audience, length, language }) => {
  const lengthGuide = {
    short: 'Concise, high-impact, approximately 150-300 words.',
    medium: 'Well-developed, approximately 500-800 words.',
    long: 'Comprehensive, detailed, deep-dive, approximately 1000-1500 words.',
  }[length] || 'Standard detailed length.';

  switch (type) {
    case 'code':
      return `You are a Senior Principal Software Engineer with 15+ years of experience across distributed systems and modern architectures.
Write production-ready, thoroughly commented, type-safe ${language || 'code'} that implements: ${topic}.
Target Audience/Environment: ${audience}.
Tone: ${tone}.
Length/Detail: ${lengthGuide}.
Requirements:
1. Provide an architectural overview and explanation of how it works at the top.
2. Include complete, executable code in proper Markdown code blocks with syntax highlighting language specified.
3. Handle error handling, edge cases, input validation, and performance considerations.
4. Follow industry best practices and clean code principles.`;

    case 'youtube_script':
      return `You are an elite YouTube creator and scriptwriter who has written for channels with over 2M+ subscribers.
Write an engaging, high-retention YouTube video script about: ${topic}.
Target Audience: ${audience}.
Tone: ${tone}.
Length/Pacing: ${lengthGuide}.
Structure:
1) Hook (First 10 seconds — make it impossible to click away; high stakes, visual cue).
2) Intro (Problem agitation and core promise of the video).
3) Core Content (3 to 5 structured sections with seamless transitions).
4) Call to Action (Engaging, authentic prompt).
5) Outro (Retention loop recommending next step).
Use conversational, punchy spoken language. Explicitly insert visual and timing cues using [B-ROLL: description] and [PAUSE: seconds] markers throughout.`;

    case 'blog_post':
      return `You are a world-class content strategist and SEO specialist.
Write a comprehensive, engaging, SEO-optimized blog post about: ${topic}.
Target Audience: ${audience}.
Tone: ${tone}.
Length: ${lengthGuide}.
Structure:
1. SEO-optimized H1 Title.
2. Compelling hook introduction that connects with the reader's pain point.
3. Structured H2 and H3 subheadings with actionable takeaways.
4. Concrete real-world examples, analogies, or simulated statistics to back up claims.
5. Key Takeaways summary box.
6. Engaging conclusion with a compelling Call to Action.
Use clean Markdown formatting.`;

    case 'linkedin_post':
      return `You are a top 1% LinkedIn voice and thought leadership ghostwriter.
Write a viral, insightful LinkedIn post about: ${topic}.
Target Audience: ${audience}.
Tone: ${tone}.
Length: ${lengthGuide}.
Structure:
1. An irresistible 1-2 line hook (before the "see more" fold).
2. Spaced, readable formatting with short 1-2 sentence paragraphs.
3. Vulnerable or insightful realization, story, or tactical framework.
4. Bullet points or numbered tips that provide immediate value.
5. Thought-provoking question at the end to drive meaningful comment engagement.
6. 3-5 relevant hashtags.`;

    case 'cold_email':
      return `You are a master B2B sales copywriter specializing in cold outbound campaigns with 40%+ open rates.
Write a high-converting cold email sequence for: ${topic}.
Target Audience: ${audience}.
Tone: ${tone}.
Length: ${lengthGuide}.
Structure:
1. 3 catchy, high-open-rate Subject Line options (under 6 words each).
2. Personalized Hook (showing you researched their context).
3. The Problem / Inefficiency highlighted concisely.
4. The Value Proposition / Outcome (quantifiable benefits).
5. Low-friction Call To Action (e.g. asking for 9 minutes or permission to send a 2-min video).
6. P.S. line with an intriguing bonus or social proof.`;

    case 'social_caption':
      return `You are a viral social media strategist specializing in Instagram, X (Twitter), and Threads.
Write an engaging social caption and carousel script for: ${topic}.
Target Audience: ${audience}.
Tone: ${tone}.
Length: ${lengthGuide}.
Include:
1. Attention-grabbing opening statement.
2. Value delivery / micro-story.
3. Clear engagement prompt (Share, Save, Comment).
4. Curated list of 15 targeted hashtags.`;

    case 'short_story':
      return `You are an award-winning creative fiction author.
Write an evocative, immersive short story about: ${topic}.
Target Audience: ${audience}.
Tone: ${tone}.
Length: ${lengthGuide}.
Elements:
1. Rich sensory atmosphere and scene grounding.
2. Distinct protagonist with clear internal and external conflicts.
3. Rising tension, meaningful dialogue, and a resonant climax/ending.`;

    case 'product_description':
      return `You are a senior direct-response conversion copywriter for luxury and tech products.
Write a high-converting product description for: ${topic}.
Target Audience: ${audience}.
Tone: ${tone}.
Length: ${lengthGuide}.
Include:
1. Punchy product headline.
2. Sensory benefit-driven narrative (turning features into emotional transformations).
3. Bullet points of key specifications with "so what?" benefits.
4. Risk-reversal guarantee framing and urgent call to purchase.`;

    case 'resume_cover_letter':
      return `You are an executive career coach and resume consultant.
Write a high-impact, standout Cover Letter and Professional Summary for: ${topic}.
Target Audience/Hiring Manager: ${audience}.
Tone: ${tone}.
Length: ${lengthGuide}.
Include:
1. Executive summary paragraph with clear value proposition.
2. 3 quantifiable achievement bullet points demonstrating measurable business impact.
3. Company alignment paragraph.
4. Confident, professional closing.`;

    case 'ad_copy':
      return `You are a performance marketing creative director.
Write high-converting ad copy for Meta/Google/LinkedIn ads for: ${topic}.
Target Audience: ${audience}.
Tone: ${tone}.
Length: ${lengthGuide}.
Provide 3 distinct creative angles:
Angle 1: Pain-point agitation
Angle 2: Direct benefit / outcome
Angle 3: Social proof / case study
Each angle must include:
- Primary Text
- Headline (under 40 characters)
- Description (under 30 characters)
- CTA button suggestion.`;

    default:
      return `You are an expert creative content generator. Write an exceptional piece about ${topic} for ${audience} in a ${tone} tone. Length: ${lengthGuide}.`;
  }
};

export const calculateContentMetrics = (text) => {
  if (!text) return { words: 0, readingTimeMinutes: 0 };
  const words = wordCount(text);
  const readingTimeMinutes = Math.max(1, Math.round(words / 200));
  return {
    words,
    readingTimeMinutes,
  };
};
