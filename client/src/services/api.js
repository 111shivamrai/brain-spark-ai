const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

const getHeaders = (isMultipart = false) => {
  const token = localStorage.getItem('brainspark_token');
  const headers = {};
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (response) => {
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/pdf')) {
    return response.blob();
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Request failed with status ' + response.status);
  }
  return data;
};

// ==========================================
// AUTH API
// ==========================================

export const apiSignup = async (payload) => {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

export const apiSignin = async (payload) => {
  const res = await fetch(`${API_BASE}/auth/signin`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

export const apiGoogleAuth = async (payload) => {
  const res = await fetch(`${API_BASE}/auth/google`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

export const apiForgotPassword = async (email) => {
  const res = await fetch(`${API_BASE}/auth/forgot-password`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ email }),
  });
  return handleResponse(res);
};

export const apiGetMe = async () => {
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const apiUpdateProfile = async (updates) => {
  const res = await fetch(`${API_BASE}/auth/profile`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(updates),
  });
  return handleResponse(res);
};

// ==========================================
// MINDCHAT API
// ==========================================

export const apiSendChatMessage = async (message, uid) => {
  const res = await fetch(`${API_BASE}/chat/send`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ message, uid }),
  });
  return handleResponse(res);
};

export const apiGetChatHistory = async (uid) => {
  const res = await fetch(`${API_BASE}/chat/history/${uid}`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const apiClearChatHistory = async (uid) => {
  const res = await fetch(`${API_BASE}/chat/clear/${uid}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  return handleResponse(res);
};

// ==========================================
// PAPERBRAIN API
// ==========================================

export const apiUploadPaper = async (formData) => {
  const res = await fetch(`${API_BASE}/paper/upload`, {
    method: 'POST',
    headers: getHeaders(true),
    body: formData,
  });
  return handleResponse(res);
};

export const apiAnalyzePaper = async (paperId) => {
  const res = await fetch(`${API_BASE}/paper/analyze/${paperId}`, {
    method: 'POST',
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const apiGetPaperSummary = async (paperId) => {
  const res = await fetch(`${API_BASE}/paper/summary/${paperId}`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const apiAskPaperQuestion = async (paperId, question) => {
  const res = await fetch(`${API_BASE}/paper/ask`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ paperId, question }),
  });
  return handleResponse(res);
};

export const apiListPapers = async (uid) => {
  const res = await fetch(`${API_BASE}/paper/history/${uid}`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const apiDeletePaper = async (paperId) => {
  const res = await fetch(`${API_BASE}/paper/${paperId}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const apiDownloadPaperPdf = async (paperId) => {
  const res = await fetch(`${API_BASE}/paper/download/${paperId}`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
};

// ==========================================
// CONTENTFORGE API
// ==========================================

export const apiGetContentTypes = async () => {
  const res = await fetch(`${API_BASE}/content/types`);
  return handleResponse(res);
};

export const apiGenerateContent = async (payload) => {
  const res = await fetch(`${API_BASE}/content/generate`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

export const apiGetSavedContent = async (uid) => {
  const res = await fetch(`${API_BASE}/content/saved/${uid}`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const apiDeleteSavedContent = async (contentId) => {
  const res = await fetch(`${API_BASE}/content/${contentId}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  return handleResponse(res);
};

// ==========================================
// AI STUDY ROOM API
// ==========================================

export const apiGenerateStudyRoom = async (topicOrNotes) => {
  const res = await fetch(`${API_BASE}/study/generate`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ topicOrNotes }),
  });
  return handleResponse(res);
};

export const apiGetStudySessions = async (uid) => {
  const res = await fetch(`${API_BASE}/study/sessions/${uid}`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const apiSaveStudyScore = async (sessionId, quizScore) => {
  const res = await fetch(`${API_BASE}/study/score`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ sessionId, quizScore }),
  });
  return handleResponse(res);
};

export const apiDeleteStudySession = async (sessionId) => {
  const res = await fetch(`${API_BASE}/study/${sessionId}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  return handleResponse(res);
};
