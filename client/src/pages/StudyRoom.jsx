import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import ReactFlow, { MiniMap, Controls, Background } from 'reactflow';
import 'reactflow/dist/style.css';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Shuffle,
  Download,
  Trash2,
  HelpCircle,
  Layers,
  Network,
  CreditCard,
  Share2,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useThemeStore } from '../store/useThemeStore.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

const BRANCH_COLORS = ['#0D9488', '#2563EB', '#D97706', '#E11D48'];

export const StudyRoom = () => {
  const { user } = useAuthStore();
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  const [topicOrNotes, setTopicOrNotes] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genStage, setGenStage] = useState(0);
  const [currentSession, setCurrentSession] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [activeTab, setActiveTab] = useState('quiz');
  const [pastSessions, setPastSessions] = useState([]);

  // Quiz state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [correctCountState, setCorrectCountState] = useState(0);

  // Flashcard state
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState(new Set());
  const [learningCards, setLearningCards] = useState(new Set());
  const [flashcardDeck, setFlashcardDeck] = useState([]);

  useEffect(() => {
    if (!user?.uid) return;
    loadSessions();
  }, [user]);

  useEffect(() => {
    if (!isGenerating) {
      setGenStage(0);
      return;
    }
    setGenStage(1);
    const t1 = setTimeout(() => setGenStage(2), 1500);
    const t2 = setTimeout(() => setGenStage(3), 3000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isGenerating]);

  const loadSessions = async () => {
    try {
      const res = await api.get(`/study/sessions/${user.uid}`);
      if (res.data.success && Array.isArray(res.data.sessions)) {
        setPastSessions(res.data.sessions);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const setupSession = (id, pkg) => {
    setSessionId(id);
    setCurrentSession(pkg);
    setActiveTab('quiz');
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setCorrectCountState(0);
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setMasteredCards(new Set());
    setLearningCards(new Set());
    setFlashcardDeck(pkg.flashcards || []);
  };

  const handleGenerate = async (e) => {
    e?.preventDefault();
    if (!topicOrNotes.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const res = await api.post('/study/generate', {
        topicOrNotes: topicOrNotes.trim(),
      });
      if (res.data.success && res.data.package) {
        setupSession(res.data.sessionId, res.data.package);
        await loadSessions();
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not build study room.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectAnswer = (qIdx, optIdx) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmitQuiz = async () => {
    if (!currentSession?.quiz) return;
    const optionLetters = ['a', 'b', 'c', 'd'];
    let correct = 0;
    currentSession.quiz.forEach((q, idx) => {
      const chosen = selectedAnswers[idx];
      const chosenLetter = typeof chosen === 'number' ? optionLetters[chosen] : chosen?.toLowerCase();
      if (chosenLetter === q.correct?.toLowerCase()) {
        correct++;
      }
    });

    const pct = Math.round((correct / currentSession.quiz.length) * 100);
    setCorrectCountState(correct);
    setQuizSubmitted(true);

    if (pct >= 70) {
      confetti({ particleCount: 80, spread: 65, origin: { y: 0.6 } });
    }

    if (sessionId) {
      try {
        await api.post('/study/score', { sessionId, quizScore: pct });
        await loadSessions();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleRetakeQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setCorrectCountState(0);
  };

  const handleMarkFlashcard = (isKnown) => {
    const card = flashcardDeck[currentCardIndex];
    if (!card) return;
    const key = card.id || currentCardIndex;
    setIsFlipped(false);

    if (isKnown) {
      setMasteredCards((prev) => new Set(prev).add(key));
      setLearningCards((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    } else {
      setLearningCards((prev) => new Set(prev).add(key));
      setMasteredCards((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }

    if (currentCardIndex < flashcardDeck.length - 1) {
      setTimeout(() => setCurrentCardIndex((p) => p + 1), 150);
    }
  };

  const handleShuffleFlashcards = () => {
    setFlashcardDeck([...flashcardDeck].sort(() => Math.random() - 0.5));
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  const handleDeleteSession = async (sId) => {
    try {
      await api.delete(`/study/${sId}`);
      setPastSessions((prev) => prev.filter((s) => s.id !== sId));
      if (sessionId === sId) {
        setCurrentSession(null);
        setSessionId(null);
      }
    } catch {
      toast.error('Could not delete session.');
    }
  };

  const { rfNodes, rfEdges } = useMemo(() => {
    if (!currentSession?.mindmap) return { rfNodes: [], rfEdges: [] };
    const centerLabel = currentSession.mindmap.center || currentSession.topic || 'Topic';
    const branches = currentSession.mindmap.branches || [];

    const nodes = [
      {
        id: 'center',
        position: { x: 380, y: 240 },
        data: { label: centerLabel },
        style: {
          background: '#0D9488',
          color: '#FFFFFF',
          border: 'none',
          borderRadius: '8px',
          padding: '10px 16px',
          fontFamily: 'Space Grotesk, sans-serif',
          fontWeight: 600,
          fontSize: '14px',
          minWidth: 120,
          textAlign: 'center',
        },
      },
    ];
    const edges = [];

    const total = branches.length || 1;
    branches.forEach((branch, bIdx) => {
      const angle = (bIdx / total) * 2 * Math.PI - Math.PI / 2;
      const bx = 380 + Math.cos(angle) * 220;
      const by = 240 + Math.sin(angle) * 165;
      const color = BRANCH_COLORS[bIdx % BRANCH_COLORS.length];
      const bId = `branch-${bIdx}`;

      nodes.push({
        id: bId,
        position: { x: bx, y: by },
        data: { label: branch.label },
        style: {
          background: `${color}26`,
          color,
          border: `1px solid ${color}`,
          borderRadius: '6px',
          padding: '6px 12px',
          fontWeight: 600,
          fontSize: '12px',
          minWidth: 90,
          textAlign: 'center',
        },
      });

      edges.push({
        id: `e-center-${bId}`,
        source: 'center',
        target: bId,
        animated: true,
        style: { stroke: color, strokeWidth: 2 },
      });

      const children = branch.children || [];
      children.forEach((child, cIdx) => {
        const spread = (cIdx - (children.length - 1) / 2) * 52;
        const lx = bx + Math.cos(angle) * 165;
        const ly = by + Math.sin(angle) * 110 + spread;
        const lId = `leaf-${bIdx}-${cIdx}`;

        nodes.push({
          id: lId,
          position: { x: lx, y: ly },
          data: { label: child },
          style: {
            background: isDark ? '#121220' : '#F4F4FA',
            color: isDark ? '#EEEEFF' : '#0F0F1E',
            border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#E2E2EE'}`,
            borderRadius: '10px',
            padding: '6px 10px',
            fontSize: '13px',
            maxWidth: 160,
          },
        });

        edges.push({
          id: `e-${bId}-${lId}`,
          source: bId,
          target: lId,
          animated: true,
          style: { stroke: color, strokeWidth: 2 },
        });
      });
    });

    return { rfNodes: nodes, rfEdges: edges };
  }, [currentSession, isDark]);

  const handleDownloadMindMapSvg = () => {
    if (!rfNodes.length) return;
    const minX = Math.min(...rfNodes.map((n) => n.position.x)) - 60;
    const minY = Math.min(...rfNodes.map((n) => n.position.y)) - 60;
    const maxX = Math.max(...rfNodes.map((n) => n.position.x)) + 240;
    const maxY = Math.max(...rfNodes.map((n) => n.position.y)) + 120;
    const width = maxX - minX;
    const height = maxY - minY;

    const nodeMap = Object.fromEntries(rfNodes.map((n) => [n.id, n]));
    const edgeSvg = rfEdges
      .map((e) => {
        const s = nodeMap[e.source];
        const t = nodeMap[e.target];
        if (!s || !t) return '';
        return `<line x1="${s.position.x + 60}" y1="${s.position.y + 20}" x2="${t.position.x + 60}" y2="${t.position.y + 20}" stroke="${e.style?.stroke || '#0D9488'}" stroke-width="2" />`;
      })
      .join('\n');

    const nodeSvg = rfNodes
      .map((n) => {
        const bg = n.style?.background || '#121220';
        const fg = n.style?.color || '#FFFFFF';
        const safeLabel = String(n.data?.label || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
        return `<g transform="translate(${n.position.x}, ${n.position.y})">
          <rect width="140" height="36" rx="8" fill="${bg}" />
          <text x="70" y="22" text-anchor="middle" fill="${fg}" font-family="Inter, sans-serif" font-size="11">${safeLabel.slice(0, 22)}</text>
        </g>`;
      })
      .join('\n');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${width} ${height}" width="${width}" height="${height}">
      <rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="${isDark ? '#07070C' : '#FAFAFA'}" />
      ${edgeSvg}
      ${nodeSvg}
    </svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(currentSession?.topic || 'mindmap').replace(/[^a-zA-Z0-9_-]/g, '_')}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const firstName = user?.name ? user.name.split(' ')[0] : 'friend';
  const quizQuestions = currentSession?.quiz || [];
  const currentQ = quizQuestions[currentQuestionIndex];
  const currentCard = flashcardDeck[currentCardIndex];

  const loadStages = [
    { id: 1, label: 'Creating quiz questions...', icon: HelpCircle },
    { id: 2, label: 'Building flashcards...', icon: Layers },
    { id: 3, label: 'Drawing mind map...', icon: Network },
  ];

  const tabItems = [
    { id: 'quiz', label: `Quiz  ${quizQuestions.length} Qs` },
    { id: 'flashcards', label: `Flashcards  ${flashcardDeck.length}` },
    { id: 'mindmap', label: 'Mind Map' },
  ];
  const activeTabIdx = tabItems.findIndex((t) => t.id === activeTab);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="max-w-[1120px] mx-auto px-5 sm:px-8 py-8 space-y-10"
    >
      {/* Centered Generation Input Area */}
      <div className="max-w-[560px] mx-auto space-y-4">
        <div className="flex flex-col items-center text-center space-y-2">
          <BookOpen className="w-8 h-8 text-[#0D9488]" />
          <h1 className="font-heading font-bold text-[24px] sm:text-[32px] tracking-[-0.015em] text-theme-text">
            What do you want to learn today?
          </h1>
        </div>

        {/* Topic Suggestions */}
        <div className="space-y-2 pt-1">
          <p className="text-[12px] text-theme-textSecondary">Or try one of these:</p>
          <div className="flex flex-wrap gap-2">
            {[
              'Machine Learning',
              'World War II',
              'Binary Search Trees',
              'Marketing Funnel',
              'JavaScript Closures',
            ].map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setTopicOrNotes(topic)}
                className="bg-theme-s2 border border-theme-border hover:border-[#0D9488] text-[12px] font-medium text-theme-text px-3 py-1 rounded-full transition-colors"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleGenerate} className="space-y-3">
          <textarea
            value={topicOrNotes}
            onChange={(e) => setTopicOrNotes(e.target.value)}
            placeholder="Enter a topic or paste your notes..."
            className="input-field w-full h-[90px] px-3.5 py-3 text-[15px] resize-none"
          />

          {isGenerating ? (
            <div className="surface-card rounded-[8px] p-4 space-y-2.5">
              {loadStages.map((st) => {
                const Icon = st.icon;
                const isActive = genStage === st.id;
                const isDone = genStage > st.id;
                return (
                  <div
                    key={st.id}
                    className={`flex items-center space-x-2.5 text-[14px] ${
                      isActive
                        ? 'text-theme-text font-medium'
                        : isDone
                          ? 'text-[#059669]'
                          : 'text-theme-textMuted opacity-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{st.label}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <button
              type="submit"
              disabled={!topicOrNotes.trim()}
              className="w-full py-3 rounded-[7px] bg-[#0D9488] hover:bg-[#0F766E] text-white text-[14px] font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Generate Study Room
            </button>
          )}
        </form>

        {/* What you'll get preview row */}
        <div className="bg-theme-s1 border border-theme-border rounded-[10px] p-5 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-start space-x-2.5">
            <HelpCircle className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[13px] text-theme-text">10 Quiz Questions</p>
              <p className="text-[12px] text-theme-textSecondary mt-0.5">
                Multiple choice with explanations
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-2.5">
            <CreditCard className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[13px] text-theme-text">15 Flashcards</p>
              <p className="text-[12px] text-theme-textSecondary mt-0.5">
                Two-sided, tap to flip
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-2.5">
            <Share2 className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[13px] text-theme-text">Mind Map</p>
              <p className="text-[12px] text-theme-textSecondary mt-0.5">
                Visual concept connections
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Post-generation Results */}
      {currentSession && (
        <div className="space-y-6">
          {/* Tab Bar with sliding #0D9488 underline */}
          <div className="border-b border-theme-border relative flex space-x-8">
            {tabItems.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`pb-3 text-[14px] font-medium transition-colors w-32 text-center ${
                  activeTab === t.id
                    ? 'text-theme-text font-semibold'
                    : 'text-theme-textSecondary hover:text-theme-text'
                }`}
              >
                {t.label}
              </button>
            ))}
            <div
              className="absolute bottom-0 left-0 w-32 h-[2px] bg-[#0D9488] transition-transform duration-200 ease-out"
              style={{
                transform: `translateX(${activeTabIdx * (128 + 32)}px)`,
              }}
            />
          </div>

          {/* TAB 1: QUIZ */}
          {activeTab === 'quiz' && (
            <div className="max-w-[640px] mx-auto">
              {!quizSubmitted && currentQ ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-[13px] font-medium text-theme-textSecondary">
                    <span>
                      Question {currentQuestionIndex + 1} of {quizQuestions.length}
                    </span>
                  </div>
                  <div className="h-[10px] w-full rounded-[6px] bg-theme-s2 overflow-hidden">
                    <div
                      className="h-full bg-[#0D9488] transition-all duration-300"
                      style={{
                        width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 100}%`,
                      }}
                    />
                  </div>

                  <div className="surface-card rounded-[10px] p-6 space-y-5">
                    <h2 className="font-heading font-semibold text-[18px] text-theme-text leading-snug">
                      {currentQ.question}
                    </h2>

                    <div className="space-y-2.5">
                      {currentQ.options?.map((opt, idx) => {
                        const isSelected = selectedAnswers[currentQuestionIndex] === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectAnswer(currentQuestionIndex, idx)}
                            className={`w-full px-4 py-3 rounded-[7px] border text-left font-medium text-[14px] transition-colors ${
                              isSelected
                                ? 'border-[#0D9488] bg-[#0D9488]/[0.08] text-theme-text'
                                : 'bg-theme-s2 border-theme-border text-theme-text hover:border-theme-borderHover'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {selectedAnswers[currentQuestionIndex] !== undefined && (
                      <div className="pt-2">
                        {currentQuestionIndex < quizQuestions.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => setCurrentQuestionIndex((p) => p + 1)}
                            className="w-full py-3 rounded-[7px] bg-[#0D9488] hover:bg-[#0F766E] text-white text-[14px] font-semibold transition-colors"
                          >
                            Next →
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleSubmitQuiz}
                            className="w-full py-3 rounded-[7px] bg-[#0D9488] hover:bg-[#0F766E] text-white text-[14px] font-semibold transition-colors"
                          >
                            Finish Quiz
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : quizSubmitted ? (
                <div className="space-y-6">
                  <div className="surface-card rounded-[10px] p-8 text-center space-y-2">
                    <div className="font-heading font-extrabold text-[56px] leading-none text-[#0D9488]">
                      {correctCountState} / {quizQuestions.length}
                    </div>
                    <p className="font-heading font-semibold text-[20px] text-theme-text pt-1">
                      Well done, {firstName}!
                    </p>
                    <div className="pt-4 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleRetakeQuiz}
                        className="btn-ghost px-4 py-2 text-[13px] font-medium inline-flex items-center space-x-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Retake Quiz</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('flashcards')}
                        className="px-4 py-2 rounded-[7px] bg-[#0D9488] hover:bg-[#0F766E] text-white text-[13px] font-semibold transition-colors"
                      >
                        Go to Flashcards →
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {quizQuestions.map((q, idx) => {
                      const letters = ['a', 'b', 'c', 'd'];
                      const chosenIdx = selectedAnswers[idx];
                      const chosenLetter = typeof chosenIdx === 'number' ? letters[chosenIdx] : '';
                      const isCorrect = chosenLetter === q.correct?.toLowerCase();
                      const correctOptIdx = letters.indexOf(q.correct?.toLowerCase());
                      return (
                        <div key={idx} className="surface-card rounded-[8px] p-4 space-y-1.5">
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-heading font-semibold text-[14px] text-theme-text">
                              {idx + 1}. {q.question}
                            </p>
                            {isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-[#E11D48] shrink-0" />
                            )}
                          </div>
                          {!isCorrect && correctOptIdx >= 0 && (
                            <p className="text-[12px] text-[#059669] font-medium">
                              Answer: {q.options?.[correctOptIdx]}
                            </p>
                          )}
                          {q.explanation && (
                            <p className="text-[13px] text-theme-textSecondary">{q.explanation}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* TAB 2: FLASHCARDS */}
          {activeTab === 'flashcards' && currentCard && (
            <div className="max-w-[480px] mx-auto space-y-5">
              <div
                className="w-full h-[280px] perspective-1200 cursor-pointer"
                onClick={() => setIsFlipped(!isFlipped)}
              >
                <div
                  className={`relative w-full h-full transform-style-3d transition-transform duration-400 ease-in-out ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  <div className="absolute inset-0 backface-hidden rounded-[12px] bg-[#0D9488] p-8 flex flex-col items-center justify-center text-center">
                    <p className="font-heading font-semibold text-[18px] text-white leading-snug">
                      {currentCard.front || currentCard.question}
                    </p>
                    <span className="absolute bottom-5 text-[11px] text-white/50">
                      Tap to flip
                    </span>
                  </div>

                  <div className="absolute inset-0 backface-hidden rotate-y-180 surface-card rounded-[12px] p-8 flex items-center justify-center text-center">
                    <p className="text-[16px] text-theme-text leading-relaxed">
                      {currentCard.back || currentCard.answer}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center space-x-6 text-[14px] text-theme-textSecondary">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentCardIndex((p) => Math.max(0, p - 1));
                    setIsFlipped(false);
                  }}
                  disabled={currentCardIndex === 0}
                  className="hover:text-theme-text disabled:opacity-30"
                >
                  ← Prev
                </button>
                <span>
                  {currentCardIndex + 1} / {flashcardDeck.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentCardIndex((p) => Math.min(flashcardDeck.length - 1, p + 1));
                    setIsFlipped(false);
                  }}
                  disabled={currentCardIndex === flashcardDeck.length - 1}
                  className="hover:text-theme-text disabled:opacity-30"
                >
                  Next →
                </button>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleMarkFlashcard(true)}
                    className={`px-4 py-2 rounded-[7px] text-[13px] font-medium border transition-colors ${
                      masteredCards.has(currentCard.id || currentCardIndex)
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : 'border-[#059669] text-[#059669] hover:bg-[#059669]/10'
                    }`}
                  >
                    Known ✓
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMarkFlashcard(false)}
                    className={`px-4 py-2 rounded-[7px] text-[13px] font-medium border transition-colors ${
                      learningCards.has(currentCard.id || currentCardIndex)
                        ? 'bg-[#E11D48] text-white border-[#E11D48]'
                        : 'border-[#E11D48] text-[#E11D48] hover:bg-[#E11D48]/10'
                    }`}
                  >
                    Still Learning ✗
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleShuffleFlashcards}
                  className="text-[13px] text-theme-textSecondary hover:text-theme-text inline-flex items-center space-x-1"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Shuffle</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: MIND MAP (React Flow) */}
          {activeTab === 'mindmap' && (
            <div className="surface-card rounded-[12px] overflow-hidden relative h-[500px]">
              <button
                type="button"
                onClick={handleDownloadMindMapSvg}
                className="btn-ghost absolute top-4 right-4 z-10 px-3 py-1.5 text-[12px] font-medium bg-theme-s1 inline-flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download as SVG</span>
              </button>

              <ReactFlow
                nodes={rfNodes}
                edges={rfEdges}
                fitView
                proOptions={{ hideAttribution: true }}
              >
                <Background color={isDark ? '#252538' : '#E2E2EE'} gap={20} />
                <Controls position="bottom-left" />
                <MiniMap
                  position="bottom-right"
                  style={{
                    backgroundColor: isDark ? '#0D0D18' : '#FFFFFF',
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : '#E2E2EE'}`,
                  }}
                  nodeColor={(n) => n.style?.background || '#0D9488'}
                />
              </ReactFlow>
            </div>
          )}
        </div>
      )}

      {/* Past Sessions */}
      {pastSessions.length > 0 && (
        <div className="pt-6 border-t border-theme-border space-y-3">
          <h3 className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-theme-textSecondary">
            Past Sessions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pastSessions.map((s) => (
              <div
                key={s.id}
                onClick={() => setupSession(s.id, s)}
                className="surface-card surface-card-hover rounded-[8px] p-4 cursor-pointer flex items-center justify-between"
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-theme-text truncate">{s.topic}</p>
                  <p className="text-[12px] text-theme-textSecondary mt-0.5">
                    {s.quizScore != null ? `Last score: ${s.quizScore}%` : 'Ready to review'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSession(s.id);
                  }}
                  className="p-1.5 text-theme-textMuted hover:text-[#E11D48]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};
