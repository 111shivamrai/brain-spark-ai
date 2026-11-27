import { getFirestore, FieldValue } from '../config/firebase.js';
import { logger } from '../config/logger.js';

export const createUserProfile = async (uid, data) => {
  const db = getFirestore();
  const userRef = db.collection('users').doc(uid);

  const newProfile = {
    uid,
    name: data.name || 'Anonymous User',
    email: data.email,
    passwordHash: data.passwordHash || null,
    profession: data.profession || 'Professional / Learner',
    goals: data.goals || 'Expand knowledge and leverage AI productivity',
    interests: data.interests || 'Artificial Intelligence, Science, Growth',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    chatHistory: [],
    savedContent: [],
    uploadedPapers: [],
    studySessions: [],
  };

  await userRef.set(newProfile);
  logger.info(`Firestore user document created for uid: ${uid}`);
  return newProfile;
};

export const getUserProfile = async (uid) => {
  const db = getFirestore();
  const doc = await db.collection('users').doc(uid).get();
  if (!doc.exists) {
    return null;
  }
  return doc.data();
};

export const getUserByEmail = async (email) => {
  const db = getFirestore();
  const usersRef = db.collection('users');
  const snapshot = await usersRef.get();
  for (const doc of snapshot.docs) {
    const data = doc.data();
    if (data.email && data.email.toLowerCase() === email.toLowerCase()) {
      return data;
    }
  }
  return null;
};

export const updateUserProfile = async (uid, updates) => {
  const db = getFirestore();
  const userRef = db.collection('users').doc(uid);
  const dataToUpdate = {
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  await userRef.update(dataToUpdate);
  return await getUserProfile(uid);
};

// ==========================================
// CHAT HISTORY
// ==========================================

export const appendChatHistory = async (uid, message) => {
  const db = getFirestore();
  const userRef = db.collection('users').doc(uid);
  const entry = {
    id: message.id || `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    role: message.role, // 'user' | 'assistant'
    content: message.content,
    timestamp: message.timestamp || new Date().toISOString(),
    sentiment: message.sentiment || null,
  };

  await userRef.update({
    chatHistory: FieldValue.arrayUnion(entry),
    updatedAt: new Date().toISOString(),
  });

  return entry;
};

export const getChatHistory = async (uid, limitCount = 30) => {
  const profile = await getUserProfile(uid);
  if (!profile || !profile.chatHistory) return [];
  const history = profile.chatHistory;
  return history.slice(-limitCount);
};

export const clearChatHistory = async (uid) => {
  const db = getFirestore();
  const userRef = db.collection('users').doc(uid);
  await userRef.update({
    chatHistory: [],
    updatedAt: new Date().toISOString(),
  });
  return true;
};

// ==========================================
// SAVED CONTENT
// ==========================================

export const appendSavedContent = async (uid, contentItem) => {
  const db = getFirestore();
  const userRef = db.collection('users').doc(uid);
  const entry = {
    id: contentItem.id || `content_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    type: contentItem.type,
    topic: contentItem.topic,
    tone: contentItem.tone,
    audience: contentItem.audience,
    length: contentItem.length,
    output: contentItem.output,
    createdAt: new Date().toISOString(),
  };

  await userRef.update({
    savedContent: FieldValue.arrayUnion(entry),
    updatedAt: new Date().toISOString(),
  });

  return entry;
};

export const getSavedContent = async (uid) => {
  const profile = await getUserProfile(uid);
  return (profile && profile.savedContent) || [];
};

export const deleteSavedContent = async (uid, contentId) => {
  const db = getFirestore();
  const profile = await getUserProfile(uid);
  if (!profile) return false;

  const filtered = (profile.savedContent || []).filter((item) => item.id !== contentId);
  await db.collection('users').doc(uid).update({
    savedContent: filtered,
    updatedAt: new Date().toISOString(),
  });
  return true;
};

// ==========================================
// UPLOADED PAPERS
// ==========================================

export const appendUploadedPaper = async (uid, paperItem) => {
  const db = getFirestore();
  const userRef = db.collection('users').doc(uid);
  const entry = {
    id: paperItem.id || `paper_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    fileName: paperItem.fileName,
    storageUrl: paperItem.storageUrl || '',
    filePath: paperItem.filePath || '',
    extractedText: paperItem.extractedText || '',
    sections: paperItem.sections || {},
    summary: paperItem.summary || null,
    createdAt: new Date().toISOString(),
  };

  await userRef.update({
    uploadedPapers: FieldValue.arrayUnion(entry),
    updatedAt: new Date().toISOString(),
  });

  return entry;
};

export const updatePaperSummary = async (uid, paperId, summary) => {
  const db = getFirestore();
  const profile = await getUserProfile(uid);
  if (!profile) return null;

  const papers = profile.uploadedPapers || [];
  const updatedPapers = papers.map((paper) => {
    if (paper.id === paperId) {
      return { ...paper, summary };
    }
    return paper;
  });

  await db.collection('users').doc(uid).update({
    uploadedPapers: updatedPapers,
    updatedAt: new Date().toISOString(),
  });

  return updatedPapers.find((p) => p.id === paperId);
};

export const getUploadedPapers = async (uid) => {
  const profile = await getUserProfile(uid);
  return (profile && profile.uploadedPapers) || [];
};

export const getUploadedPaperById = async (uid, paperId) => {
  const papers = await getUploadedPapers(uid);
  return papers.find((p) => p.id === paperId) || null;
};

export const deleteUploadedPaper = async (uid, paperId) => {
  const db = getFirestore();
  const profile = await getUserProfile(uid);
  if (!profile) return false;

  const filtered = (profile.uploadedPapers || []).filter((p) => p.id !== paperId);
  await db.collection('users').doc(uid).update({
    uploadedPapers: filtered,
    updatedAt: new Date().toISOString(),
  });
  return true;
};

// ==========================================
// STUDY SESSIONS
// ==========================================

export const appendStudySession = async (uid, sessionItem) => {
  const db = getFirestore();
  const userRef = db.collection('users').doc(uid);
  const entry = {
    id: sessionItem.id || `study_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    topic: sessionItem.topic,
    quizScore: sessionItem.quizScore || null,
    quiz: sessionItem.quiz || [],
    flashcards: sessionItem.flashcards || [],
    mindmap: sessionItem.mindmap || {},
    createdAt: new Date().toISOString(),
  };

  await userRef.update({
    studySessions: FieldValue.arrayUnion(entry),
    updatedAt: new Date().toISOString(),
  });

  return entry;
};

export const updateStudySessionScore = async (uid, sessionId, quizScore) => {
  const db = getFirestore();
  const profile = await getUserProfile(uid);
  if (!profile) return null;

  const sessions = profile.studySessions || [];
  const updatedSessions = sessions.map((s) => {
    if (s.id === sessionId) {
      return { ...s, quizScore };
    }
    return s;
  });

  await db.collection('users').doc(uid).update({
    studySessions: updatedSessions,
    updatedAt: new Date().toISOString(),
  });

  return updatedSessions.find((s) => s.id === sessionId);
};

export const getStudySessions = async (uid) => {
  const profile = await getUserProfile(uid);
  return (profile && profile.studySessions) || [];
};

export const deleteStudySession = async (uid, sessionId) => {
  const db = getFirestore();
  const profile = await getUserProfile(uid);
  if (!profile) return false;

  const filtered = (profile.studySessions || []).filter((s) => s.id !== sessionId);
  await db.collection('users').doc(uid).update({
    studySessions: filtered,
    updatedAt: new Date().toISOString(),
  });
  return true;
};
