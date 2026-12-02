import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import ReactFlow, { MiniMap, Controls, Background } from 'reactflow';
import 'reactflow/dist/style.css';
import {
  Zap,
  Check,
  X,
  RotateCcw,
  Shuffle,
  Download,
  Trash2,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useThemeStore } from '../store/useThemeStore.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

const BRANCH_COLORS = ['#7C6FFF', '#00D8FF', '#F59E0B', '#00E5A0'];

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

  // Build React Flow Nodes & Edges from currentSession.mindmap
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
          background: '#7C6FFF',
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
          background: color,
          color: '#FFFFFF',
          border: 'none',
          borderRadius: '6px',
          padding: '8px 12px',
          fontWeight: 600,
          fontSize: '12px',
          minWidth: 96,
          textAlign: 'center',
        },
      });

      edges.push({
        id: `e-center-${bId}`,
        source: 'center',
        target: bId,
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
            background: isDark ? '#131320' : '#FFFFFF',
            color: isDark ? '#F0F0FF' : '#111128',
            border: `1px solid ${color}`,
            borderRadius: '10px',
            padding: '6px 10px',
            fontSize: '11px',
            maxWidth: 160,
          },
        });

        edges.push({
          id: `e-${bId}-${lId}`,
          source: bId,
          target: lId,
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
        return `<line x1="${s.position.x + 60}" y1="${s.position.y + 20}" x2="${t.position.x + 60}" y2="${t.position.y + 20}" stroke="${e.style?.stroke || '#7C6FFF'}" stroke-width="2" />`;
      })
      .join('\n');

    const nodeSvg = rfNodes
      .map((n) => {
        const bg = n.style?.background || '#131320';
        const fg = n.style?.color || '#FFFFFF';
        const safeLabel = String(n.data?.label || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
        return `<g transform="translate(${n.position.x}, ${n.position.y})">
          <rect width="140" height="36" rx="8" fill="${bg}" stroke="${n.style?.border ? '#7C6FFF' : 'none'}" />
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-10"
    >
      {/* Centered Generation Input Area */}
      <div className="max-w-[600px] mx-auto space-y-4">
        <h1 className="font-heading font-bold text-[24px] text-theme-text text-center">
          What do you want to master today?
        </h1>

        <form onSubmit={handleGenerate} className="space-y-3">
          <textarea
            value={topicOrNotes}
            onChange={(e) => setTopicOrNotes(e.target.value)}
            placeholder="Type a topic (e.g. 'Binary Search Trees') or paste your notes..."
            className="input-field w-full h-[100px] px-4 py-3 rounded-[12px] text-[15px] resize-none"
          />

          {isGenerating ? (
            <div className="surface-card rounded-xl p-4 space-y-2 text-center">
              <p className={`text-sm transition-opacity ${genStage === 1 ? 'text-theme-text font-medium' : 'text-theme-textSecondary opacity-50'}`}>
                🧠 Generating quiz questions...
              </p>
              <p className={`text-sm transition-opacity ${genStage === 2 ? 'text-theme-text font-medium' : 'text-theme-textSecondary opacity-50'}`}>
                🃏 Creating flashcards...
              </p>
              <p className={`text-sm transition-opacity ${genStage === 3 ? 'text-theme-text font-medium' : 'text-theme-textSecondary opacity-50'}`}>
                🗺️ Building mind map...
              </p>
            </div>
          ) : (
            <button
              type="submit"
              disabled={!topicOrNotes.trim()}
              className="btn-primary w-full py-3.5 rounded-xl text-[15px] font-semibold flex items-center justify-center space-x-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Zap className="w-4 h-4 text-white" />
              <span>Generate Study Room</span>
            </button>
          )}
        </form>
      </div>

      {/* Post-generation Results */}
      {currentSession && (
        <div className="space-y-6">
          {/* Tab Bar */}
          <div className="flex items-center space-x-8 border-b border-theme-border">
            {[
              { id: 'quiz', label: `Quiz  ${quizQuestions.length} Qs` },
              { id: 'flashcards', label: `Flashcards  ${flashcardDeck.length} cards` },
              { id: 'mindmap', label: 'Mind Map' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`pb-3 text-[14px] font-heading font-semibold relative transition-colors ${
                  activeTab === t.id
                    ? 'text-theme-primary'
                    : 'text-theme-textSecondary hover:text-theme-text'
                }`}
              >
                {t.label}
                {activeTab === t.id && (
                  <motion.div
                    layoutId="studyroom-tab-underline"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-theme-primary"
                    transition={{ duration: 0.2 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* TAB 1: QUIZ */}
          {activeTab === 'quiz' && (
            <motion.div
              key="tab-quiz"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="max-w-2xl mx-auto"
            >
              {!quizSubmitted && currentQ ? (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="text-[12px] font-medium text-theme-textSecondary">
                      Question {currentQuestionIndex + 1} of {quizQuestions.length}
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-theme-bg1 overflow-hidden">
                      <div
                        className="h-full bg-theme-primary transition-all duration-300"
                        style={{
                          width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="surface-card rounded-[20px] p-7 space-y-5">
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
                            className={`w-full px-4 py-3.5 rounded-xl border text-left font-sans font-medium text-[14px] transition-all flex items-center justify-between ${
                              isSelected
                                ? 'border-theme-primary bg-theme-codeBg text-theme-text'
                                : 'bg-theme-bg2 border-theme-border text-theme-text hover:border-theme-borderHover'
                            }`}
                          >
                            <span>{opt}</span>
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
                            className="btn-primary w-full py-3.5 rounded-xl text-[14px] font-semibold"
                          >
                            Next Question
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleSubmitQuiz}
                            className="btn-primary w-full py-3.5 rounded-xl text-[14px] font-semibold"
                          >
                            Submit Quiz
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : quizSubmitted ? (
                <div className="space-y-6">
                  <div className="surface-card rounded-[20px] p-8 text-center space-y-2">
                    <div className="font-heading font-extrabold text-[60px] leading-none text-theme-primary">
                      {correctCountState}/{quizQuestions.length}
                    </div>
                    <p className="text-[18px] text-theme-text">
                      {correctCountState >= 7 ? `Great work, ${firstName}!` : `Keep practicing, ${firstName}.`}
                    </p>
                    <div className="pt-4 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleRetakeQuiz}
                        className="btn-ghost px-5 py-2.5 rounded-lg text-xs font-semibold inline-flex items-center space-x-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Retake Quiz</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('flashcards')}
                        className="btn-primary px-5 py-2.5 rounded-lg text-xs font-semibold"
                      >
                        Study Flashcards
                      </button>
                    </div>
                  </div>

                  {/* Question Breakdown */}
                  <div className="space-y-3">
                    {quizQuestions.map((q, idx) => {
                      const letters = ['a', 'b', 'c', 'd'];
                      const chosenIdx = selectedAnswers[idx];
                      const chosenLetter = typeof chosenIdx === 'number' ? letters[chosenIdx] : '';
                      const isCorrect = chosenLetter === q.correct?.toLowerCase();
                      const correctOptIdx = letters.indexOf(q.correct?.toLowerCase());
                      return (
                        <div key={idx} className="surface-card rounded-xl p-5 space-y-2">
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-heading font-semibold text-[15px] text-theme-text">
                              {idx + 1}. {q.question}
                            </p>
                            {isCorrect ? (
                              <Check className="w-5 h-5 text-theme-success shrink-0" />
                            ) : (
                              <X className="w-5 h-5 text-red-500 shrink-0" />
                            )}
                          </div>
                          {!isCorrect && correctOptIdx >= 0 && (
                            <p className="text-xs text-theme-success font-medium">
                              Correct answer: {q.options?.[correctOptIdx]}
                            </p>
                          )}
                          {q.explanation && (
                            <p className="text-xs text-theme-textSecondary leading-relaxed">
                              {q.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </motion.div>
          )}

          {/* TAB 2: FLASHCARDS */}
          {activeTab === 'flashcards' && currentCard && (
            <motion.div
              key="tab-flashcards"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="max-w-[480px] mx-auto space-y-6"
            >
              {/* Progress Dots */}
              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                {flashcardDeck.map((c, idx) => {
                  const key = c.id || idx;
                  const isKnown = masteredCards.has(key);
                  const isLearning = learningCards.has(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setCurrentCardIndex(idx);
                        setIsFlipped(false);
                      }}
                      className={`w-2.5 h-2.5 rounded-full transition-transform ${
                        idx === currentCardIndex ? 'scale-125 ring-2 ring-theme-primary/40' : ''
                      } ${
                        isKnown
                          ? 'bg-theme-success'
                          : isLearning
                            ? 'bg-red-500'
                            : 'bg-theme-border'
                      }`}
                      aria-label={`Card ${idx + 1}`}
                    />
                  );
                })}
              </div>

              {/* 3D Flip Card */}
              <div
                className="w-full h-[280px] perspective-1200 cursor-pointer"
                onClick={() => setIsFlipped(!isFlipped)}
              >
                <div
                  className={`relative w-full h-full transform-style-3d transition-transform duration-400 ease-in-out ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front */}
                  <div
                    className="absolute inset-0 backface-hidden rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-lg"
                    style={{ background: 'linear-gradient(135deg, #7C6FFF, #00D8FF)' }}
                  >
                    <p className="font-heading font-semibold text-[18px] text-white leading-snug">
                      {currentCard.front || currentCard.question}
                    </p>
                    <span className="absolute bottom-5 text-[12px] text-white/60">
                      Tap to flip
                    </span>
                  </div>

                  {/* Back */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 surface-card rounded-2xl p-8 flex items-center justify-center text-center">
                    <p className="text-[16px] text-theme-text leading-relaxed">
                      {currentCard.back || currentCard.answer}
                    </p>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between text-xs text-theme-textSecondary">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentCardIndex((p) => Math.max(0, p - 1));
                    setIsFlipped(false);
                  }}
                  disabled={currentCardIndex === 0}
                  className="hover:text-theme-text disabled:opacity-30 font-medium"
                >
                  ← Prev
                </button>
                <span>
                  Card {currentCardIndex + 1} of {flashcardDeck.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentCardIndex((p) => Math.min(flashcardDeck.length - 1, p + 1));
                    setIsFlipped(false);
                  }}
                  disabled={currentCardIndex === flashcardDeck.length - 1}
                  className="hover:text-theme-text disabled:opacity-30 font-medium"
                >
                  Next →
                </button>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleMarkFlashcard(true)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      masteredCards.has(currentCard.id || currentCardIndex)
                        ? 'bg-theme-success text-white border-theme-success'
                        : 'border-theme-success text-theme-success hover:bg-theme-success/10'
                    }`}
                  >
                    Known ✓
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMarkFlashcard(false)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      learningCards.has(currentCard.id || currentCardIndex)
                        ? 'bg-red-500 text-white border-red-500'
                        : 'border-red-500 text-red-500 hover:bg-red-500/10'
                    }`}
                  >
                    Still Learning ✗
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleShuffleFlashcards}
                  className="text-xs text-theme-textSecondary hover:text-theme-text inline-flex items-center space-x-1"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Shuffle</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* TAB 3: MIND MAP (React Flow) */}
          {activeTab === 'mindmap' && (
            <motion.div
              key="tab-mindmap"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="surface-card rounded-2xl overflow-hidden relative h-[540px]"
            >
              <button
                type="button"
                onClick={handleDownloadMindMapSvg}
                className="btn-ghost absolute top-4 right-4 z-10 px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center space-x-1.5 bg-theme-bg2"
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
                    backgroundColor: isDark ? '#0C0C15' : '#FFFFFF',
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : '#E2E2EE'}`,
                  }}
                  nodeColor={(n) => n.style?.background || '#7C6FFF'}
                />
              </ReactFlow>
            </motion.div>
          )}
        </div>
      )}

      {/* Past Sessions */}
      {pastSessions.length > 0 && (
        <div className="pt-4 border-t border-theme-border space-y-3">
          <h3 className="font-sans font-semibold text-[12px] uppercase tracking-[0.06em] text-theme-textSecondary">
            Past Study Sessions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pastSessions.map((s) => (
              <div
                key={s.id}
                onClick={() => setupSession(s.id, s)}
                className="surface-card surface-card-hover rounded-xl p-4 cursor-pointer flex items-center justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-theme-text truncate">{s.topic}</p>
                  <p className="text-xs text-theme-textSecondary mt-0.5">
                    {s.quizScore != null ? `Last score: ${s.quizScore}%` : 'Ready to review'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSession(s.id);
                  }}
                  className="p-1.5 text-theme-textMuted hover:text-[#FF6B9D]"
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
