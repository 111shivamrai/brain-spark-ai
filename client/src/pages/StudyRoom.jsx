import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  GraduationCap,
  Sparkles,
  CheckCircle,
  XCircle,
  RotateCcw,
  Shuffle,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Trash2,
  Award,
  Layers,
  HelpCircle,
  Download,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

export const StudyRoom = () => {
  const { user } = useAuthStore();
  const [topicOrNotes, setTopicOrNotes] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentSession, setCurrentSession] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [activeTab, setActiveTab] = useState('quiz'); // 'quiz' | 'flashcards' | 'mindmap'
  const [pastSessions, setPastSessions] = useState([]);

  // ==========================================
  // QUIZ STATE
  // ==========================================
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // ==========================================
  // FLASHCARD STATE
  // ==========================================
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState(new Set());
  const [learningCards, setLearningCards] = useState(new Set());
  const [flashcardDeck, setFlashcardDeck] = useState([]);

  // ==========================================
  // MIND MAP STATE
  // ==========================================
  const [zoomLevel, setZoomLevel] = useState(1);
  const mindMapSvgRef = useRef(null);

  useEffect(() => {
    if (!user?.uid) return;
    loadSessions();
  }, [user]);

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

  const handleGenerate = async (e) => {
    e?.preventDefault();
    if (!topicOrNotes.trim()) {
      toast.error('Please enter a topic or study notes');
      return;
    }

    setIsGenerating(true);
    try {
      const res = await api.post('/study/generate', {
        topicOrNotes: topicOrNotes.trim(),
      });

      if (res.data.success && res.data.package) {
        setupSession(res.data.sessionId, res.data.package);
        toast.success('Study room package built!');
        await loadSessions();
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const setupSession = (id, pkg) => {
    setSessionId(id);
    setCurrentSession(pkg);
    // Reset Quiz
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
    // Reset Flashcards
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setMasteredCards(new Set());
    setLearningCards(new Set());
    setFlashcardDeck(pkg.flashcards || []);
  };

  const handleSelectAnswer = (qIndex, optionKey) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qIndex]: optionKey }));
  };

  const handleSubmitQuiz = async () => {
    if (!currentSession?.quiz) return;
    let correctCount = 0;
    currentSession.quiz.forEach((q, idx) => {
      const chosen = selectedAnswers[idx];
      const correct = q.correct?.toLowerCase();
      const optionLetters = ['a', 'b', 'c', 'd'];
      const chosenLetter = typeof chosen === 'number' ? optionLetters[chosen] : chosen?.toLowerCase();
      if (chosenLetter === correct) {
        correctCount++;
      }
    });

    const finalScore = Math.round((correctCount / currentSession.quiz.length) * 100);
    setQuizScore(finalScore);
    setQuizSubmitted(true);

    if (finalScore >= 70) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }

    if (sessionId) {
      try {
        await api.post('/study/score', {
          sessionId,
          quizScore: finalScore,
        });
        await loadSessions();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleMarkFlashcard = (isKnown) => {
    const currentCard = flashcardDeck[currentCardIndex];
    if (!currentCard) return;

    setIsFlipped(false);
    if (isKnown) {
      setMasteredCards((prev) => new Set(prev).add(currentCard.id));
      setLearningCards((prev) => {
        const next = new Set(prev);
        next.delete(currentCard.id);
        return next;
      });
    } else {
      setLearningCards((prev) => new Set(prev).add(currentCard.id));
      setMasteredCards((prev) => {
        const next = new Set(prev);
        next.delete(currentCard.id);
        return next;
      });
    }

    if (currentCardIndex < flashcardDeck.length - 1) {
      setCurrentCardIndex((prev) => prev + 1);
    }
  };

  const handleShuffleFlashcards = () => {
    const shuffled = [...flashcardDeck].sort(() => Math.random() - 0.5);
    setFlashcardDeck(shuffled);
    setCurrentCardIndex(0);
    setIsFlipped(false);
    toast.success('Flashcards reshuffled');
  };

  const handleDeleteSession = async (sId) => {
    try {
      await api.delete(`/study/${sId}`);
      setPastSessions((prev) => prev.filter((s) => s.id !== sId));
      if (sessionId === sId) {
        setCurrentSession(null);
        setSessionId(null);
      }
      toast.success('Session deleted');
    } catch (e) {
      toast.error('Failed to delete session');
    }
  };

  const downloadMindMapSvg = () => {
    if (!mindMapSvgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(mindMapSvgRef.current);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(currentSession?.topic || 'MindMap').replace(/[^a-zA-Z0-9_-]/g, '_')}_mindmap.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast.success('Mind map downloaded as SVG!');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="glass-card p-6 rounded-2xl border border-theme-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-bold text-emerald-400 mb-1">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Interactive Mastery Suite</span>
          </div>
          <h2 className="text-2xl font-heading font-extrabold text-theme-text">AI Study Room</h2>
          <p className="text-xs text-theme-textSecondary mt-1">
            Instant 10-Question Quiz, 15 Animated 3D Flashcards, and Visual Mind Map.
          </p>
        </div>
      </div>

      {/* Generation Input Box */}
      <div className="glass-card p-6 rounded-2xl border border-theme-border">
        <form onSubmit={handleGenerate} className="space-y-3">
          <label className="block text-xs font-heading font-bold text-theme-text uppercase tracking-wider">
            What do you want to study?
          </label>
          <textarea
            rows={2}
            required
            value={topicOrNotes}
            onChange={(e) => setTopicOrNotes(e.target.value)}
            placeholder="Enter a topic (e.g. 'Quantum Computing & Shor Algorithm') or paste your raw study notes..."
            className="w-full p-3 rounded-xl bg-theme-surface border border-theme-border text-xs text-theme-text placeholder-theme-textSecondary/60 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
          />
          <button
            type="submit"
            disabled={isGenerating || !topicOrNotes.trim()}
            className="w-full gradient-btn py-3 rounded-xl font-heading font-bold text-sm shadow-md flex items-center justify-center space-x-2 disabled:opacity-40 transition-all"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Building your study room...</span>
              </>
            ) : (
              <>
                <span>🧠 Generate Study Room</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Main Study Arena */}
      {currentSession && (
        <div className="space-y-4">
          {/* 3 Interactive Tabs */}
          <div className="flex items-center space-x-2 border-b border-theme-border pb-2">
            <button
              onClick={() => setActiveTab('quiz')}
              className={`px-4 py-2 rounded-xl text-xs font-heading font-bold transition-all ${
                activeTab === 'quiz'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-theme-textSecondary hover:text-theme-text'
              }`}
            >
              📝 1. Quiz (10 Questions)
            </button>
            <button
              onClick={() => setActiveTab('flashcards')}
              className={`px-4 py-2 rounded-xl text-xs font-heading font-bold transition-all ${
                activeTab === 'flashcards'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-theme-textSecondary hover:text-theme-text'
              }`}
            >
              🃏 2. Flashcards (15 Cards)
            </button>
            <button
              onClick={() => setActiveTab('mindmap')}
              className={`px-4 py-2 rounded-xl text-xs font-heading font-bold transition-all ${
                activeTab === 'mindmap'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-theme-textSecondary hover:text-theme-text'
              }`}
            >
              🗺️ 3. Visual Mind Map
            </button>
          </div>

          {/* TAB 1: QUIZ */}
          {activeTab === 'quiz' && (
            <div className="glass-card p-6 rounded-2xl border border-theme-border space-y-6">
              {!quizSubmitted ? (
                <>
                  {/* Progress Header */}
                  <div className="flex items-center justify-between text-xs text-theme-textSecondary">
                    <span className="font-bold text-theme-text">
                      Question {currentQuestionIndex + 1} of {currentSession.quiz.length}
                    </span>
                    <span>Topic: {currentSession.topic}</span>
                  </div>

                  <div className="w-full bg-theme-surface h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-400 h-full transition-all duration-300"
                      style={{
                        width: `${((currentQuestionIndex + 1) / currentSession.quiz.length) * 100}%`,
                      }}
                    />
                  </div>

                  {/* Question Card */}
                  {currentSession.quiz[currentQuestionIndex] && (
                    <div className="space-y-4">
                      <h4 className="text-base sm:text-lg font-heading font-bold text-theme-text">
                        {currentSession.quiz[currentQuestionIndex].question}
                      </h4>

                      {/* 4 Options */}
                      <div className="grid grid-cols-1 gap-2.5">
                        {currentSession.quiz[currentQuestionIndex].options.map((opt, optIdx) => {
                          const optionLetters = ['a', 'b', 'c', 'd'];
                          const isSelected = selectedAnswers[currentQuestionIndex] === optIdx;
                          return (
                            <button
                              key={optIdx}
                              onClick={() => handleSelectAnswer(currentQuestionIndex, optIdx)}
                              className={`p-3.5 rounded-xl border text-xs sm:text-sm text-left transition-all flex items-center space-x-3 ${
                                isSelected
                                  ? 'bg-emerald-500/20 border-emerald-500 text-white font-semibold shadow-sm'
                                  : 'bg-theme-surface border-theme-border text-theme-text hover:bg-theme-glass'
                              }`}
                            >
                              <span className="w-6 h-6 rounded-lg bg-theme-card border border-theme-border flex items-center justify-center font-bold text-xs uppercase text-theme-textSecondary shrink-0">
                                {optionLetters[optIdx]}
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex items-center justify-between pt-4 border-t border-theme-border">
                    <button
                      onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                      disabled={currentQuestionIndex === 0}
                      className="px-4 py-2 rounded-xl border border-theme-border text-xs font-semibold text-theme-textSecondary hover:text-theme-text disabled:opacity-30"
                    >
                      ← Previous
                    </button>

                    {currentQuestionIndex < currentSession.quiz.length - 1 ? (
                      <button
                        onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                        className="gradient-btn px-5 py-2 rounded-xl text-xs font-bold"
                      >
                        Next Question →
                      </button>
                    ) : (
                      <button
                        onClick={handleSubmitQuiz}
                        className="gradient-btn-accent px-6 py-2 rounded-xl text-xs font-bold shadow-lg"
                      >
                        Submit Quiz & See Score 🎉
                      </button>
                    )}
                  </div>
                </>
              ) : (
                /* QUIZ RESULTS REVIEW */
                <div className="space-y-6">
                  <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
                    <Award className="w-10 h-10 text-emerald-400 mx-auto" />
                    <h3 className="text-2xl font-heading font-black text-white">
                      Score: {quizScore}%
                    </h3>
                    <p className="text-xs text-theme-textSecondary">
                      {quizScore >= 80 ? 'Exceptional mastery of core concepts!' : 'Solid effort! Review explanations below to strengthen memory.'}
                    </p>
                    <button
                      onClick={() => {
                        setSelectedAnswers({});
                        setQuizSubmitted(false);
                        setCurrentQuestionIndex(0);
                      }}
                      className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-xl border border-emerald-500/40 text-xs font-bold text-emerald-400 mt-2"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retake Quiz</span>
                    </button>
                  </div>

                  {/* Question-by-question review */}
                  <div className="space-y-4">
                    <h4 className="font-heading font-bold text-sm text-theme-text">Question Breakdown</h4>
                    {currentSession.quiz.map((q, idx) => {
                      const optionLetters = ['a', 'b', 'c', 'd'];
                      const chosenIdx = selectedAnswers[idx];
                      const chosenLetter = typeof chosenIdx === 'number' ? optionLetters[chosenIdx] : null;
                      const correctLetter = q.correct?.toLowerCase();
                      const isCorrect = chosenLetter === correctLetter;

                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-theme-surface border border-theme-border space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs sm:text-sm font-bold text-theme-text">
                              {idx + 1}. {q.question}
                            </p>
                            {isCorrect ? (
                              <span className="flex items-center space-x-1 text-xs text-emerald-400 font-bold shrink-0">
                                <CheckCircle className="w-4 h-4" />
                                <span>Correct</span>
                              </span>
                            ) : (
                              <span className="flex items-center space-x-1 text-xs text-rose-400 font-bold shrink-0">
                                <XCircle className="w-4 h-4" />
                                <span>Wrong</span>
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-theme-textSecondary">
                            Your answer: <strong className="text-theme-text">{chosenLetter ? q.options[chosenIdx] : 'None'}</strong>
                          </p>
                          {!isCorrect && (
                            <p className="text-xs text-emerald-400">
                              Correct answer: <strong>{q.options[optionLetters.indexOf(correctLetter)] || correctLetter}</strong>
                            </p>
                          )}
                          <p className="text-xs text-theme-textSecondary bg-theme-card p-2.5 rounded-lg border border-theme-border leading-relaxed">
                            💡 <strong>Explanation:</strong> {q.explanation}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: FLASHCARDS */}
          {activeTab === 'flashcards' && (
            <div className="glass-card p-6 rounded-2xl border border-theme-border space-y-6">
              <div className="flex items-center justify-between text-xs text-theme-textSecondary">
                <span>
                  Card <strong>{currentCardIndex + 1}</strong> of <strong>{flashcardDeck.length}</strong>
                </span>
                <div className="flex items-center space-x-3">
                  <span className="text-emerald-400 font-bold">✓ Known: {masteredCards.size}</span>
                  <span className="text-rose-400 font-bold">✗ Learning: {learningCards.size}</span>
                  <button
                    onClick={handleShuffleFlashcards}
                    className="p-1 rounded text-theme-textSecondary hover:text-theme-text flex items-center space-x-1"
                    title="Shuffle"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Shuffle</span>
                  </button>
                </div>
              </div>

              {/* 3D Flip Card */}
              {flashcardDeck[currentCardIndex] && (
                <div
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="perspective-1000 w-full max-w-lg mx-auto h-72 cursor-pointer select-none"
                >
                  <div
                    className={`relative w-full h-full transform-style-3d transition-transform duration-500 rounded-2xl border border-theme-border ${
                      isFlipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* Front Side */}
                    <div className="absolute inset-0 backface-hidden glass-card rounded-2xl p-8 flex flex-col justify-between text-center shadow-xl">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-theme-primary">
                        Question / Prompt (Click to flip)
                      </span>
                      <h4 className="text-lg sm:text-xl font-heading font-bold text-theme-text my-auto">
                        {flashcardDeck[currentCardIndex].front}
                      </h4>
                      <p className="text-[11px] text-theme-textSecondary">Tap to reveal answer ↺</p>
                    </div>

                    {/* Back Side */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 bg-theme-surface border border-emerald-500/30 rounded-2xl p-8 flex flex-col justify-between text-center shadow-xl">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        Answer & Key Insight
                      </span>
                      <p className="text-sm sm:text-base text-theme-text leading-relaxed my-auto">
                        {flashcardDeck[currentCardIndex].back}
                      </p>
                      <p className="text-[11px] text-theme-textSecondary">Tap to flip back</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Flashcard Sorting Actions */}
              <div className="flex items-center justify-center space-x-4 max-w-md mx-auto pt-2">
                <button
                  onClick={() => handleMarkFlashcard(false)}
                  className="flex-1 py-3 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 font-heading font-bold text-xs flex items-center justify-center space-x-2 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Still Learning ✗</span>
                </button>
                <button
                  onClick={() => handleMarkFlashcard(true)}
                  className="flex-1 py-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/30 font-heading font-bold text-xs flex items-center justify-center space-x-2 transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Known ✓</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: VISUAL MIND MAP */}
          {activeTab === 'mindmap' && (
            <div className="glass-card p-6 rounded-2xl border border-theme-border space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-heading font-bold text-sm text-theme-text">Interactive Mind Map</h4>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setZoomLevel((z) => Math.min(1.6, z + 0.15))}
                    className="p-1.5 rounded-lg border border-theme-border text-theme-textSecondary hover:text-theme-text"
                    title="Zoom in"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setZoomLevel((z) => Math.max(0.6, z - 0.15))}
                    className="p-1.5 rounded-lg border border-theme-border text-theme-textSecondary hover:text-theme-text"
                    title="Zoom out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={downloadMindMapSvg}
                    className="px-3 py-1.5 rounded-lg border border-theme-border text-xs font-semibold text-theme-text hover:bg-theme-card flex items-center space-x-1"
                    title="Download SVG"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download SVG</span>
                  </button>
                </div>
              </div>

              {/* Mind Map Interactive Graph SVG */}
              <div className="w-full h-[520px] bg-theme-surface rounded-xl border border-theme-border overflow-hidden relative flex items-center justify-center cursor-grab active:cursor-grabbing">
                <div
                  style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
                  className="transition-transform duration-200"
                >
                  <svg
                    ref={mindMapSvgRef}
                    width="860"
                    height="500"
                    viewBox="0 0 860 500"
                    className="select-none"
                  >
                    {/* Background Grid Pattern */}
                    <defs>
                      <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                        <circle cx="15" cy="15" r="0.8" fill="rgba(255,255,255,0.08)" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />

                    {/* Center Node */}
                    <g transform="translate(430, 250)">
                      <rect
                        x="-90"
                        y="-26"
                        width="180"
                        height="52"
                        rx="16"
                        fill="#7C6FFF"
                        stroke="#00D8FF"
                        strokeWidth="2"
                        filter="drop-shadow(0 0 16px rgba(124,111,255,0.4))"
                      />
                      <text
                        textAnchor="middle"
                        dy="6"
                        fill="#FFFFFF"
                        fontWeight="bold"
                        fontSize="13"
                        fontFamily="Space Grotesk, sans-serif"
                      >
                        {(currentSession.mindmap?.center || currentSession.topic).substring(0, 22)}
                      </text>
                    </g>

                    {/* Branches */}
                    {currentSession.mindmap?.branches?.map((branch, bIdx) => {
                      const totalBranches = currentSession.mindmap.branches.length;
                      const angle = (bIdx / totalBranches) * 2 * Math.PI;
                      const branchRadius = 170;
                      const bx = 430 + Math.cos(angle) * branchRadius;
                      const by = 250 + Math.sin(angle) * branchRadius;

                      const branchColors = ['#00D8FF', '#FF6B9D', '#00E5A0', '#F59E0B', '#A855F7', '#EC4899'];
                      const bColor = branchColors[bIdx % branchColors.length];

                      return (
                        <g key={bIdx}>
                          {/* Line from center to branch */}
                          <path
                            d={`M 430 250 Q ${(430 + bx) / 2} ${(250 + by) / 2} ${bx} ${by}`}
                            stroke={bColor}
                            strokeWidth="2"
                            strokeDasharray="4 2"
                            fill="none"
                            opacity="0.8"
                          />

                          {/* Branch Node */}
                          <g transform={`translate(${bx}, ${by})`}>
                            <rect
                              x="-75"
                              y="-20"
                              width="150"
                              height="40"
                              rx="12"
                              fill="#0F0F1C"
                              stroke={bColor}
                              strokeWidth="1.5"
                            />
                            <text
                              textAnchor="middle"
                              dy="5"
                              fill="#EEEEFF"
                              fontSize="11"
                              fontWeight="600"
                              fontFamily="Inter, sans-serif"
                            >
                              {branch.label.substring(0, 18)}
                            </text>
                          </g>

                          {/* Children leaves */}
                          {branch.children?.map((child, cIdx) => {
                            const childOffset = (cIdx - (branch.children.length - 1) / 2) * 36;
                            const cx = bx + Math.cos(angle) * 75;
                            const cy = by + Math.sin(angle) * 75 + childOffset;

                            return (
                              <g key={cIdx}>
                                <line
                                  x1={bx}
                                  y1={by}
                                  x2={cx}
                                  y2={cy}
                                  stroke={bColor}
                                  strokeWidth="1"
                                  opacity="0.4"
                                />
                                <circle cx={cx} cy={cy} r="3" fill={bColor} />
                                <text
                                  x={cx + (Math.cos(angle) >= 0 ? 8 : -8)}
                                  y={cy + 3}
                                  textAnchor={Math.cos(angle) >= 0 ? 'start' : 'end'}
                                  fill="#8888AA"
                                  fontSize="10"
                                  fontFamily="Inter, sans-serif"
                                >
                                  {child.substring(0, 16)}
                                </text>
                              </g>
                            );
                          })}
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PAST STUDY SESSIONS (Below Arena) */}
      <div className="glass-card p-6 rounded-2xl border border-theme-border space-y-4">
        <h4 className="font-heading font-bold text-base text-theme-text">Past Mastery Sessions ({pastSessions.length})</h4>

        {pastSessions.length === 0 ? (
          <p className="text-xs text-theme-textSecondary py-4 text-center">No study sessions generated yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pastSessions.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-xl bg-theme-surface border border-theme-border flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                      {s.quizScore !== null ? `Score: ${s.quizScore}%` : 'Not Scored'}
                    </span>
                    <span className="text-[10px] text-theme-textSecondary">
                      {new Date(s.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h5 className="font-bold text-xs text-theme-text line-clamp-2">{s.topic}</h5>
                  <p className="text-[11px] text-theme-textSecondary mt-1">
                    {s.quizCount || 10} Questions · {s.flashcardsCount || 15} Cards
                  </p>
                </div>

                <div className="pt-2 border-t border-theme-border flex items-center justify-between">
                  <button
                    onClick={() => {
                      setTopicOrNotes(s.topic);
                      handleGenerate();
                    }}
                    className="text-xs text-emerald-400 hover:underline font-semibold"
                  >
                    Load Session →
                  </button>
                  <button
                    onClick={() => handleDeleteSession(s.id)}
                    className="text-theme-textSecondary hover:text-rose-400 p-1"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
