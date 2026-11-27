# BrainSpark AI ⚡

> **Think Faster. Create Smarter. Learn Deeper.**
> Production-grade, startup-level AI intelligence platform powered by Google Gemini 1.5 Pro and Firebase.

[![Gemini 1.5 Pro](https://img.shields.io/badge/AI%20Core-Gemini%201.5%20Pro-7C6FFF?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![Firebase](https://img.shields.io/badge/Database-Firebase%20Firestore-FFCA28?style=for-the-badge&logo=firebase)](https://firebase.google.com/)
[![React 18](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-00D8FF?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-TailwindCSS%203.4-38BDF8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Socket.io](https://img.shields.io/badge/Streaming-Socket.io-010101?style=for-the-badge&logo=socket.io)](https://socket.io/)

---

## 🚀 Overview

**BrainSpark AI** is a production-grade multi-feature AI web platform designed for researchers, software engineers, and ambitious creators. Built with **Node.js, Express, Firebase Firestore & Storage, and the Google Gemini API**, the platform guarantees 100% grounded answers with zero placeholder text or generic fillers.

Every conversation, uploaded research paper, generated content piece, and study session is permanently retained in the user's isolated Firestore profile.

---

## 🎨 Dual Theme System

BrainSpark AI features two hand-crafted themes:
1. **Dark Glassmorphism (Default)**
   - Background: `#09090F` (deepest dark)
   - Surface: `#0F0F1C`
   - Primary: `#7C6FFF` (vivid purple)
   - Secondary: `#00D8FF` (electric cyan)
   - Accent: `#FF6B9D` (hot pink)
   - Glass panels with 20px backdrop blur and neon glow elevations
2. **White Premium**
   - Background: `#F5F5FF`
   - Surface: `#ECEEFF`
   - Primary: `#5B52E8`
   - Secondary: `#0099CC`
   - Accent: `#D63370`
   - Soft directional drop shadows for clean executive readability

---

## 🧠 The 4 Core Intelligence Engines

### 1. MindChat (Personalized AI Advisor)
- **Context-Aware Memory**: Injects user's profession, career goals, and past 30 conversations into the Gemini system prompt.
- **Real-Time Streaming**: Token-by-token streaming over **Socket.io** with live typing indicators.
- **Emotional Sentiment Calibration**: Analyzes language sentiment using natural NLP. If the user is stressed or overwhelmed, tone dynamically shifts to supportive, calm, and structured micro-steps.
- **Zero Microphone / Voice Input**: Dedicated text interface with pre-loaded clickable suggestion starters.

### 2. PaperBrain (Research Paper Deep Analyzer)
- **PDF Extraction**: Reads multi-page PDF documents via `pdf-parse`.
- **Structured 8-Section Summary**:
  1. Title & Authorship
  2. Plain English Summary (3-4 sentences)
  3. Problem Statement & Research Gap
  4. Research Methodology & Architecture
  5. Key Findings & Empirical Data (5-8 data-rich bullets)
  6. Limitations & Study Weaknesses
  7. Practical Real-World Applications
  8. Academic Conclusion & Future Impact
- **Retrieval-Augmented Generation (RAG)**: Ask follow-up questions about the paper; answers are strictly grounded in retrieved document chunks.
- **Formatted PDF Export**: Generates branded, multi-page PDF executive summaries on the fly using `pdf-lib`.

### 3. ContentForge (Creative Content Studio)
- **10 Domain-Specific Formats**:
  1. Production Code & Software Architecture
  2. YouTube Video Scripts (with `[B-ROLL]` and `[PAUSE]` cues)
  3. SEO Blog Posts / Articles (H1/H2/H3 structure)
  4. Viral LinkedIn Posts
  5. High-Converting Cold Outbound Sequences
  6. Social Media Captions & Hashtags
  7. Creative Fiction Short Stories
  8. Direct-Response Product Copywriting
  9. Executive Resumes & Cover Letters
  10. Performance Marketing Ad Copy
- **Live Metrics**: Automatic word count and estimated reading time calculations.
- **Export & Library**: Download as `.md` or `.txt`, copy to clipboard, or save to persistent library.

### 4. AI Study Room (Interactive Mastery Suite)
- **Input**: Enter any topic or paste study notes.
- **3-Part Generation**:
  1. **Interactive Quiz**: 10 challenging multiple choice questions with immediate scoring, explanations for wrong answers, and confetti celebrations.
  2. **Animated 3D Flashcards**: 15 cards with smooth 3D flip animation, "Known ✓" vs "Still Learning ✗" sorting, and reshuffle.
  3. **Visual Mind Map**: Interactive SVG node graph with zoom/pan controls, color-coded branches, and child concept leaves. Downloadable as SVG.

---

## 🏛️ System Architecture

```
Frontend (React 18 + Vite + TailwindCSS + Zustand + Framer Motion)
                          │
                          ▼
Backend Server (Node.js + Express + Socket.io + Winston + Rate Limiter)
       │                  │                  │                  │
       ▼                  ▼                  ▼                  ▼
Google Gemini 1.5 Pro  Firebase Firestore  Firebase Storage  Socket.io Stream
  (Reasoning Engine)    (User Profiles &     (Research PDFs)   (MindChat Live)
                             Data)
```

---

## 🔐 Environment Variables

Create a `.env` file in the `server/` directory:

```env
# Gemini API Key (from Google AI Studio)
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Admin SDK Credentials
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour_private_key\n-----END PRIVATE KEY-----"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your_project_id.iam.gserviceaccount.com
FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com

# JWT & Session Secrets
JWT_SECRET=super_secret_jwt_key_at_least_32_characters_long
PORT=5000
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

> **Note on Local Development**: When `GEMINI_API_KEY` or Firebase credentials are not yet configured, the platform automatically switches to an in-memory persistent JSON store and intelligent schema-accurate simulators so you can evaluate the complete user experience out-of-the-box!

---

## 🛠️ Installation & Quickstart

### 1. Clone the repository
```bash
git clone https://github.com/111shivamrai/brain-spark-ai.git
cd brain-spark-ai
```

### 2. Start the Backend Server
```bash
cd server
npm install
npm run dev
# Server boots at http://localhost:5000
```

### 3. Run Backend Automated Test Suite
```bash
npm test
# Executes 19 integration tests covering Auth, Chat, PaperBrain, ContentForge, and Study Room
```

### 4. Start the Frontend Client
```bash
cd ../client
npm install
npm run dev
# Vite runs at http://localhost:3000
```

---

## 🛡️ Security & Reliability Invariants

1. **P-Queue & P-Retry**: Every call to the Gemini API is rate-limited and wrapped in 3 retry attempts with a 30-second timeout.
2. **Deterministic JSON Schemas**: PaperBrain and Study Room force structured JSON outputs, validated with Zod/Joi.
3. **Data Isolation**: Firestore security rules ensure users can ONLY read and write their own documents.
4. **Rate Limiting**: Express rate limiter protects all endpoints against abuse (100 requests per 15 minutes per IP).

---

## 👥 Authors & License

- Designed & Built by **Shivam Rai**
- Powered by **Google DeepMind & Gemini API**
- Licensed under the MIT License.
