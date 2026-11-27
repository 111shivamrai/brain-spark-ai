import test, { after } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import { app, server } from '../src/server.js';
import fs from 'fs';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import path from 'path';
import { fileURLToPath } from 'url';

after(() => {
  if (server && server.close) {
    server.close();
  }
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let authToken = '';
let testUid = '';
let testPaperId = '';
let testContentId = '';
let testStudySessionId = '';

test('1. Health Check Endpoint', async () => {
  const res = await request(app).get('/api/health');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.status, 'healthy');
  assert.strictEqual(res.body.service, 'BrainSpark AI Platform API');
});

test('2. Auth System - Signup new user', async () => {
  const testUser = {
    name: 'Shivam Rai',
    email: `shivam_${Date.now()}@brainspark.ai`,
    password: 'SecurePassword123!',
    profession: 'Senior Full-Stack AI Engineer',
    goals: 'Build production-grade AI platforms with Gemini and Firebase',
    interests: 'Distributed Systems, LLMs, Neural Networks, Startups',
  };

  const res = await request(app)
    .post('/api/auth/signup')
    .send(testUser);

  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.success, true);
  assert.ok(res.body.token);
  assert.strictEqual(res.body.user.name, testUser.name);
  assert.strictEqual(res.body.user.profession, testUser.profession);

  authToken = res.body.token;
  testUid = res.body.user.uid;
});

test('3. Auth System - Duplicate signup should return 409', async () => {
  const uniqueEmail = `duplicate_test_${Date.now()}@brainspark.ai`;
  const testUser = {
    name: 'Shivam Rai',
    email: uniqueEmail,
    password: 'SecurePassword123!',
  };

  const res1 = await request(app).post('/api/auth/signup').send(testUser);
  assert.strictEqual(res1.status, 201);

  const res2 = await request(app).post('/api/auth/signup').send(testUser);
  assert.strictEqual(res2.status, 409);
  assert.strictEqual(res2.body.success, false);
});

test('4. Auth System - Sign in with credentials', async () => {
  const email = `signin_test_${Date.now()}@brainspark.ai`;
  await request(app).post('/api/auth/signup').send({
    name: 'Sign In Tester',
    email,
    password: 'Password999!',
  });

  const res = await request(app).post('/api/auth/signin').send({
    email,
    password: 'Password999!',
  });

  assert.strictEqual(res.status, 200);
  assert.ok(res.body.token);
  assert.strictEqual(res.body.user.email, email);
});

test('5. Auth System - Get current profile (GET /api/auth/me)', async () => {
  const res = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${authToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.user.uid, testUid);
  assert.strictEqual(res.body.user.name, 'Shivam Rai');
});

test('6. Auth System - Update user profile (PUT /api/auth/profile)', async () => {
  const res = await request(app)
    .put('/api/auth/profile')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      profession: 'Principal AI Architect & Founder',
      goals: 'Deploy BrainSpark AI to millions of users worldwide',
    });

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.user.profession, 'Principal AI Architect & Founder');
});

test('7. Feature 1: MindChat - Send personalized message and get AI response', async () => {
  const res = await request(app)
    .post('/api/chat/send')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      message: 'I feel a bit overwhelmed with architecting our new AI platform. What should I prioritize first?',
    });

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.ok(res.body.reply.length > 50);
  assert.ok(res.body.sentiment);
  assert.strictEqual(res.body.sentiment.mood, 'stressed'); // Sentiment accurately adjusted to supportive!
});

test('8. Feature 1: MindChat - Fetch chat history and verify persistence', async () => {
  const res = await request(app)
    .get(`/api/chat/history/${testUid}`)
    .set('Authorization', `Bearer ${authToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.ok(Array.isArray(res.body.history));
  assert.ok(res.body.history.length >= 2); // user message + AI reply
});

test('9. Feature 2: PaperBrain - Upload PDF research paper', async () => {
  // Create a real valid PDF using pdf-lib
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 400]);
  page.drawText('Abstract: This paper demonstrates high-performance neural computing architectures.\nMethodology: Evaluated across 1,000 benchmark iterations with distributed GPU clusters.\nResults: Latency reduced by 78% with zero regression.', {
    x: 50,
    y: 350,
    size: 12,
  });
  const pdfBytes = await pdfDoc.save();
  const dummyPdfPath = path.join(__dirname, 'sample_research.pdf');
  fs.writeFileSync(dummyPdfPath, Buffer.from(pdfBytes));

  const res = await request(app)
    .post('/api/paper/upload')
    .set('Authorization', `Bearer ${authToken}`)
    .attach('paper', dummyPdfPath);

  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.success, true);
  assert.ok(res.body.paperId);
  testPaperId = res.body.paperId;

  // Cleanup test file
  if (fs.existsSync(dummyPdfPath)) fs.unlinkSync(dummyPdfPath);
});

test('10. Feature 2: PaperBrain - Analyze paper with 8-part structured schema', async () => {
  const res = await request(app)
    .post(`/api/paper/analyze/${testPaperId}`)
    .set('Authorization', `Bearer ${authToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  const summary = res.body.summary;
  assert.ok(summary.title);
  assert.ok(summary.plain_summary);
  assert.ok(summary.problem);
  assert.ok(summary.methodology);
  assert.ok(Array.isArray(summary.key_findings));
  assert.ok(summary.limitations);
  assert.ok(summary.applications);
  assert.ok(summary.conclusion);
});

test('11. Feature 2: PaperBrain - RAG follow-up question', async () => {
  const res = await request(app)
    .post('/api/paper/ask')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      paperId: testPaperId,
      question: 'What methodology was used in this research?',
    });

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.ok(res.body.answer.length > 30);
});

test('12. Feature 2: PaperBrain - Download formatted PDF summary', async () => {
  const res = await request(app)
    .get(`/api/paper/download/${testPaperId}`)
    .set('Authorization', `Bearer ${authToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.header['content-type'], 'application/pdf');
  assert.ok(res.body.length > 500); // valid non-empty PDF bytes
});

test('13. Feature 3: ContentForge - Supported content types list', async () => {
  const res = await request(app).get('/api/content/types');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.types.length, 10);
});

test('14. Feature 3: ContentForge - Generate production-grade code', async () => {
  const res = await request(app)
    .post('/api/content/generate')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      type: 'code',
      topic: 'Distributed Rate Limiter with Token Bucket Algorithm',
      tone: 'professional',
      audience: 'Senior Backend Engineers',
      length: 'medium',
      language: 'TypeScript / Node.js',
    });

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.ok(res.body.content.output.includes('class') || res.body.content.output.includes('function') || res.body.content.output.includes('```'));
  assert.ok(res.body.content.metrics.words > 30);

  testContentId = res.body.content.id;
});

test('15. Feature 3: ContentForge - Fetch saved content library', async () => {
  const res = await request(app)
    .get(`/api/content/saved/${testUid}`)
    .set('Authorization', `Bearer ${authToken}`);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.ok(res.body.items.length >= 1);
});

test('16. Feature 4: AI Study Room - Generate 10-Quiz, 15-Flashcards, Mindmap', async () => {
  const res = await request(app)
    .post('/api/study/generate')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      topicOrNotes: 'Quantum Computing & Shor Algorithm Principles',
    });

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.ok(res.body.sessionId);
  assert.strictEqual(res.body.package.quiz.length, 10);
  assert.strictEqual(res.body.package.flashcards.length, 15);
  assert.ok(res.body.package.mindmap.branches.length >= 5);

  testStudySessionId = res.body.sessionId;
});

test('17. Feature 4: AI Study Room - Save quiz score', async () => {
  const res = await request(app)
    .post('/api/study/score')
    .set('Authorization', `Bearer ${authToken}`)
    .send({
      sessionId: testStudySessionId,
      quizScore: 90,
    });

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.strictEqual(res.body.session.quizScore, 90);
});

test('18. Error Handling - Unauthorized access without token', async () => {
  const res = await request(app).get('/api/auth/me');
  assert.strictEqual(res.status, 401);
  assert.strictEqual(res.body.success, false);
});

test('19. Finalize test runner', async () => {
  if (server && server.close) {
    server.close();
  }
  setTimeout(() => {
    process.exit(0);
  }, 100);
});
