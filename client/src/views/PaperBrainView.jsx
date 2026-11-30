import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  UploadCloud,
  ChevronDown,
  ChevronUp,
  Download,
  Send,
  Sparkles,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  ArrowRight,
  Loader2,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { API_BASE_URL } from '../utils/api.js';
import {
  apiUploadPaper,
  apiAnalyzePaper,
  apiAskPaperQuestion,
  apiListPapers,
  apiDeletePaper,
  apiDownloadPaperPdf,
} from '../services/api.js';

export const PaperBrainView = () => {
  const { user } = useAuth();
  const [papers, setPapers] = useState([]);
  const [currentPaperId, setCurrentPaperId] = useState(null);
  const [currentSummary, setCurrentSummary] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    title: true,
    plain_summary: true,
    problem: true,
    methodology: true,
    key_findings: true,
    limitations: true,
    applications: true,
    conclusion: true,
  });

  // RAG Question state
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [qaHistory, setQaHistory] = useState([]);
  const fileInputRef = useRef(null);

  // Load user's papers from Firestore
  useEffect(() => {
    if (!user?.uid) return;
    loadPaperLibrary();
  }, [user]);

  const loadPaperLibrary = async () => {
    try {
      const res = await apiListPapers(user.uid);
      if (res.success && Array.isArray(res.papers)) {
        setPapers(res.papers);
        if (res.papers.length > 0 && !currentPaperId) {
          const first = res.papers[0];
          setCurrentPaperId(first.id);
          if (first.hasSummary) {
            handleSelectPaper(first.id);
          }
        }
      }
    } catch (e) {
      console.error('Failed to load papers:', e);
    }
  };

  const handleSelectPaper = async (paperId) => {
    setCurrentPaperId(paperId);
    setQaHistory([]);
    try {
      const res = await fetch(`${API_BASE_URL}/paper/summary/${paperId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('brainspark_token')}` },
      });
      const data = await res.json();
      if (data.success && data.paper?.summary) {
        setCurrentSummary(data.paper.summary);
      } else {
        // If not analyzed yet, run analysis automatically
        handleTriggerAnalysis(paperId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileUpload = async (file) => {
    if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please upload a valid PDF document.');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('paper', file);

    try {
      const uploadRes = await apiUploadPaper(formData);
      if (uploadRes.success && uploadRes.paperId) {
        setCurrentPaperId(uploadRes.paperId);
        await handleTriggerAnalysis(uploadRes.paperId);
        await loadPaperLibrary();
      }
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleTriggerAnalysis = async (paperId) => {
    setIsAnalyzing(true);
    try {
      const res = await apiAnalyzePaper(paperId);
      if (res.success && res.summary) {
        setCurrentSummary(res.summary);
      }
    } catch (err) {
      alert('Analysis failed: ' + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!question.trim() || !currentPaperId || isAsking) return;

    const q = question.trim();
    setQuestion('');
    setIsAsking(true);

    try {
      const res = await apiAskPaperQuestion(currentPaperId, q);
      if (res.success) {
        setQaHistory((prev) => [
          ...prev,
          { question: q, answer: res.answer, chunksUsed: res.chunksUsed },
        ]);
      }
    } catch (err) {
      alert('Failed to get answer: ' + err.message);
    } finally {
      setIsAsking(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!currentPaperId) return;
    try {
      const blob = await apiDownloadPaperPdf(currentPaperId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(currentSummary?.title || 'Paper_Summary').replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert('Failed to download PDF summary: ' + err.message);
    }
  };

  const handleDeletePaper = async (paperId) => {
    if (!window.confirm('Delete this paper from your library?')) return;
    try {
      await apiDeletePaper(paperId);
      if (currentPaperId === paperId) {
        setCurrentPaperId(null);
        setCurrentSummary(null);
      }
      await loadPaperLibrary();
    } catch (err) {
      alert('Failed to delete paper: ' + err.message);
    }
  };

  const toggleSection = (key) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const accordionCards = [
    { key: 'title', label: '1. Title & Authorship', icon: BookOpen, content: currentSummary?.title },
    { key: 'plain_summary', label: '2. Plain English Summary (3-4 Sentences)', icon: Sparkles, content: currentSummary?.plain_summary },
    { key: 'problem', label: '3. Problem & Research Gap Addressed', icon: AlertTriangle, content: currentSummary?.problem },
    { key: 'methodology', label: '4. Methodology, Tools & Architecture', icon: Lightbulb, content: currentSummary?.methodology },
    { key: 'key_findings', label: '5. Key Findings & Quantitative Data', icon: CheckCircle, content: currentSummary?.key_findings, isList: true },
    { key: 'limitations', label: '6. Limitations & Study Weaknesses', icon: HelpCircle, content: currentSummary?.limitations },
    { key: 'applications', label: '7. Practical Real-World Applications', icon: ArrowRight, content: currentSummary?.applications },
    { key: 'conclusion', label: '8. Academic Conclusion & Future Impact', icon: FileText, content: currentSummary?.conclusion },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl glass-panel border border-gray-800">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold mb-2">
            <FileText className="w-3.5 h-3.5" />
            <span>PaperBrain Academic Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Research Paper Deep Analyzer</h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Drag and drop any research PDF for a comprehensive 8-section breakdown and interactive RAG questions.
          </p>
        </div>

        {currentSummary && (
          <button
            onClick={handleDownloadPdf}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl font-semibold text-xs text-white bg-purple-600 hover:bg-purple-500 transition-colors shadow-lg shadow-purple-600/20 shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Download Summary PDF</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Drag & Drop + Paper Library */}
        <div className="lg:col-span-1 space-y-4">
          {/* Upload Dropzone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files?.[0]) handleFileUpload(e.dataTransfer.files[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="p-6 rounded-2xl border-2 border-dashed border-gray-700 hover:border-purple-500/50 bg-gray-900/50 hover:bg-purple-500/5 cursor-pointer text-center transition-all group"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => {
                if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
              }}
              accept=".pdf"
              className="hidden"
            />
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              {isUploading || isAnalyzing ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <UploadCloud className="w-6 h-6" />
              )}
            </div>
            <p className="text-xs font-bold text-white">
              {isUploading ? 'Uploading PDF...' : isAnalyzing ? 'Running Gemini Analysis...' : 'Drop Research PDF Here'}
            </p>
            <p className="text-[10px] text-gray-500 mt-1">Supports papers up to 25MB</p>
          </div>

          {/* Library Drawer */}
          <div className="p-4 rounded-2xl glass-panel border border-gray-800">
            <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider mb-3">
              Your Papers ({papers.length})
            </h3>
            {papers.length === 0 ? (
              <p className="text-xs text-gray-500 py-3 text-center">No papers uploaded yet.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {papers.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleSelectPaper(p.id)}
                    className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-all ${
                      currentPaperId === p.id
                        ? 'bg-purple-600/20 border-purple-500/40 text-purple-200'
                        : 'bg-gray-900/50 border-gray-800 text-gray-400 hover:bg-gray-800 hover:text-white'
                    }`}
                  >
                    <div className="truncate mr-2">
                      <p className="font-semibold truncate">{p.title || p.fileName}</p>
                      <p className="text-[10px] text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeletePaper(p.id);
                      }}
                      className="text-gray-500 hover:text-red-400 p-1"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: 8 Accordion Cards + Interactive RAG Q&A */}
        <div className="lg:col-span-3 space-y-6">
          {isAnalyzing ? (
            <div className="p-12 rounded-2xl glass-panel border border-purple-500/30 text-center space-y-4">
              <Loader2 className="w-10 h-10 text-purple-400 animate-spin mx-auto" />
              <h3 className="text-lg font-bold text-white">Analyzing Paper with Gemini 1.5 Pro...</h3>
              <p className="text-xs text-gray-400 max-w-md mx-auto">
                Parsing abstract, methodologies, empirical datasets, and cross-referencing findings into the 8-card format.
              </p>
            </div>
          ) : !currentSummary ? (
            <div className="p-12 rounded-2xl glass-panel border border-gray-800 text-center space-y-4">
              <FileText className="w-12 h-12 text-gray-600 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Paper Selected</h3>
              <p className="text-xs text-gray-400 max-w-md mx-auto">
                Upload a research paper or choose one from your library to generate an expert 8-card summary.
              </p>
            </div>
          ) : (
            <>
              {/* 8 Accordion Cards */}
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-sm font-bold text-gray-300 uppercase tracking-wider">
                    Structured 8-Section Summary
                  </h2>
                  <button
                    onClick={() => {
                      const allOpen = Object.values(expandedSections).every(Boolean);
                      const next = {};
                      accordionCards.forEach((c) => (next[c.key] = !allOpen));
                      setExpandedSections(next);
                    }}
                    className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
                  >
                    Toggle All
                  </button>
                </div>

                {accordionCards.map((card) => {
                  const Icon = card.icon;
                  const isOpen = expandedSections[card.key];
                  return (
                    <div
                      key={card.key}
                      className="rounded-xl glass-panel border border-gray-800/90 overflow-hidden transition-colors"
                    >
                      <button
                        onClick={() => toggleSection(card.key)}
                        className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-gray-800/40 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <Icon className="w-4 h-4 text-purple-400 shrink-0" />
                          <span className="text-xs sm:text-sm font-bold text-gray-200">{card.label}</span>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-4 pt-1 border-t border-gray-800/60 text-xs sm:text-sm text-gray-300 leading-relaxed">
                          {card.isList ? (
                            <ul className="space-y-2 pl-4 list-disc marker:text-purple-400">
                              {Array.isArray(card.content) ? (
                                card.content.map((item, idx) => <li key={idx}>{item}</li>)
                              ) : (
                                <li>{card.content}</li>
                              )}
                            </ul>
                          ) : (
                            <p className="whitespace-pre-wrap">{card.content}</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* RAG Interactive Q&A Box */}
              <div className="p-6 rounded-2xl glass-panel border border-purple-500/20 space-y-4">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <h3 className="text-sm font-bold text-white">Ask Follow-up Questions (RAG Powered)</h3>
                </div>
                <p className="text-xs text-gray-400">
                  Ask specific technical questions. PaperBrain extracts the most relevant text chunks from the paper and generates a direct answer.
                </p>

                {/* QA stream */}
                {qaHistory.length > 0 && (
                  <div className="space-y-3 pt-2">
                    {qaHistory.map((qa, i) => (
                      <div key={i} className="p-4 rounded-xl bg-gray-900/80 border border-gray-800 space-y-2">
                        <div className="flex items-center space-x-2 text-xs font-semibold text-purple-300">
                          <span>Q:</span>
                          <span>{qa.question}</span>
                        </div>
                        <div className="text-xs text-gray-300 leading-relaxed pl-4 border-l-2 border-purple-500/50">
                          {qa.answer}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAskQuestion} className="flex items-center space-x-3 pt-2">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="e.g. What specific dataset or hardware was tested in Section 4?"
                    disabled={isAsking}
                    className="flex-1 px-4 py-2.5 bg-gray-900 border border-gray-800 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    type="submit"
                    disabled={!question.trim() || isAsking}
                    className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center space-x-2 disabled:opacity-40 transition-colors shrink-0"
                  >
                    {isAsking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    <span>Ask Paper</span>
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
