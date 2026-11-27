import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  UploadCloud,
  ChevronDown,
  ChevronUp,
  Download,
  Copy,
  RotateCcw,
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
import { useAuthStore } from '../store/useAuthStore.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

export const PaperBrain = () => {
  const { user } = useAuthStore();
  const [papers, setPapers] = useState([]);
  const [selectedPaperId, setSelectedPaperId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [currentSummary, setCurrentSummary] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Accordion state
  const [openSections, setOpenSections] = useState({
    title: true,
    plain_summary: true,
    problem: false,
    methodology: false,
    key_findings: false,
    limitations: false,
    applications: false,
    conclusion: false,
  });

  // Follow-up Q&A state
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [qaList, setQaList] = useState([]);

  // Load user papers
  useEffect(() => {
    if (!user?.uid) return;
    loadPapers();
  }, [user]);

  const loadPapers = async () => {
    try {
      const res = await api.get(`/paper/history/${user.uid}`);
      if (res.data.success && Array.isArray(res.data.papers)) {
        setPapers(res.data.papers);
        if (res.data.papers.length > 0 && !selectedPaperId) {
          handleSelectPaper(res.data.papers[0].id);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectPaper = async (paperId) => {
    setSelectedPaperId(paperId);
    setQaList([]);
    try {
      const res = await api.get(`/paper/summary/${paperId}`);
      if (res.data.success && res.data.paper?.summary) {
        setCurrentSummary(res.data.paper.summary);
      } else {
        // Trigger analysis
        runPaperAnalysis(paperId);
      }
    } catch (err) {
      toast.error('Failed to load paper details');
    }
  };

  const onDrop = (acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        toast.error('Only PDF files are supported');
        return;
      }
      setSelectedFile(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: 20 * 1024 * 1024,
    multiple: false,
  });

  const handleUploadAndAnalyze = async () => {
    if (!selectedFile) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('paper', selectedFile);

    try {
      const uploadRes = await api.post('/paper/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (uploadRes.data.success && uploadRes.data.paperId) {
        setSelectedPaperId(uploadRes.data.paperId);
        setSelectedFile(null);
        await runPaperAnalysis(uploadRes.data.paperId);
        await loadPapers();
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const runPaperAnalysis = async (paperId) => {
    setIsAnalyzing(true);
    try {
      const res = await api.post(`/paper/analyze/${paperId}`);
      if (res.data.success && res.data.summary) {
        setCurrentSummary(res.data.summary);
        toast.success('Paper analyzed with 8 structured sections!');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim() || !selectedPaperId || isAsking) return;

    const q = question.trim();
    setQuestion('');
    setIsAsking(true);

    try {
      const res = await api.post('/paper/ask', {
        paperId: selectedPaperId,
        question: q,
      });
      if (res.data.success) {
        setQaList((prev) => [
          ...prev,
          { question: q, answer: res.data.answer },
        ]);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to get answer');
    } finally {
      setIsAsking(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!selectedPaperId) return;
    try {
      const res = await api.get(`/paper/download/${selectedPaperId}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(currentSummary?.title || 'Paper_Summary').replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Formatted PDF downloaded!');
    } catch (err) {
      toast.error('Failed to download PDF');
    }
  };

  const handleCopySummary = () => {
    if (!currentSummary) return;
    const formatted = `TITLE: ${currentSummary.title}
PLAIN SUMMARY: ${currentSummary.plain_summary}
PROBLEM: ${currentSummary.problem}
METHODOLOGY: ${currentSummary.methodology}
KEY FINDINGS:
${Array.isArray(currentSummary.key_findings) ? currentSummary.key_findings.map((f) => `- ${f}`).join('\n') : currentSummary.key_findings}
LIMITATIONS: ${currentSummary.limitations}
APPLICATIONS: ${currentSummary.applications}
CONCLUSION: ${currentSummary.conclusion}`;

    navigator.clipboard.writeText(formatted);
    toast.success('Structured summary copied to clipboard');
  };

  const handleDeletePaper = async (paperId) => {
    if (!window.confirm('Delete this paper from your library?')) return;
    try {
      await api.delete(`/paper/${paperId}`);
      if (selectedPaperId === paperId) {
        setSelectedPaperId(null);
        setCurrentSummary(null);
      }
      await loadPapers();
      toast.success('Paper removed.');
    } catch (err) {
      toast.error('Failed to delete paper');
    }
  };

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const accordionItems = [
    { key: 'title', label: '📌 1. Title & Authors', icon: BookOpen, content: currentSummary?.title },
    { key: 'plain_summary', label: '📝 2. Plain English Summary', icon: Sparkles, content: currentSummary?.plain_summary },
    { key: 'problem', label: '❓ 3. Problem Statement & Research Gap', icon: AlertTriangle, content: currentSummary?.problem },
    { key: 'methodology', label: '🔬 4. Research Methodology & Architecture', icon: Lightbulb, content: currentSummary?.methodology },
    { key: 'key_findings', label: '💡 5. Key Findings & Empirical Data', icon: CheckCircle, content: currentSummary?.key_findings, isList: true },
    { key: 'limitations', label: '⚠️ 6. Limitations & Study Weaknesses', icon: HelpCircle, content: currentSummary?.limitations },
    { key: 'applications', label: '🌍 7. Real-World Applications', icon: ArrowRight, content: currentSummary?.applications },
    { key: 'conclusion', label: '✅ 8. Academic Conclusion & Impact', icon: FileText, content: currentSummary?.conclusion },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card p-6 rounded-2xl border border-theme-border">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-bold text-purple-400 mb-1">
            <FileText className="w-3.5 h-3.5" />
            <span>PaperBrain Academic Synthesis</span>
          </div>
          <h2 className="text-2xl font-heading font-extrabold text-theme-text">Research Paper Deep Analyzer</h2>
          <p className="text-xs text-theme-textSecondary mt-1">
            Extracts 8 academic sections with zero vague summaries, powered by Gemini 1.5 Pro.
          </p>
        </div>

        {currentSummary && (
          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopySummary}
              className="px-3 py-2 rounded-xl border border-theme-border text-xs font-semibold text-theme-text hover:bg-theme-card flex items-center space-x-1.5 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Summary</span>
            </button>
            <button
              onClick={handleDownloadPdf}
              className="gradient-btn px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Upload + Past Papers Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`p-6 rounded-2xl border-2 border-dashed transition-all text-center cursor-pointer ${
              isDragActive
                ? 'border-theme-primary bg-theme-primary/10'
                : 'border-theme-border hover:border-theme-primary/50 bg-theme-surface'
            }`}
          >
            <input {...getInputProps()} />
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto mb-3">
              {isUploading || isAnalyzing ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <UploadCloud className="w-6 h-6" />
              )}
            </div>
            <p className="text-xs font-bold text-theme-text">
              {selectedFile ? selectedFile.name : 'Drop your PDF here or click to browse'}
            </p>
            <p className="text-[10px] text-theme-textSecondary mt-1">
              Max 20MB · PDF only
            </p>
          </div>

          {selectedFile && !isUploading && !isAnalyzing && (
            <button
              onClick={handleUploadAndAnalyze}
              className="w-full gradient-btn py-2.5 rounded-xl text-xs font-heading font-bold shadow-md"
            >
              Analyze Paper Now →
            </button>
          )}

          {/* Past Papers Sidebar */}
          <div className="glass-card p-4 rounded-2xl border border-theme-border">
            <h4 className="text-xs font-heading font-bold text-theme-text uppercase tracking-wider mb-3">
              Past Papers ({papers.length})
            </h4>
            {papers.length === 0 ? (
              <p className="text-xs text-theme-textSecondary py-2 text-center">No papers uploaded yet.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {papers.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleSelectPaper(p.id)}
                    className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-colors ${
                      selectedPaperId === p.id
                        ? 'bg-purple-600/20 border-purple-500/40 text-purple-300 font-semibold'
                        : 'bg-theme-surface border-theme-border text-theme-textSecondary hover:text-theme-text'
                    }`}
                  >
                    <div className="truncate mr-2">
                      <p className="truncate">{p.title || p.fileName}</p>
                      <span className="text-[10px] text-theme-textSecondary/70">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeletePaper(p.id);
                      }}
                      className="text-theme-textSecondary hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: 8 Accordion Sections + Follow-up RAG */}
        <div className="lg:col-span-3 space-y-6">
          {isAnalyzing ? (
            <div className="glass-card p-12 rounded-2xl border border-purple-500/30 text-center space-y-4">
              <Loader2 className="w-10 h-10 text-purple-400 animate-spin mx-auto" />
              <h4 className="text-lg font-heading font-bold text-theme-text">
                Reading your paper... Analyzing structure... Generating insights...
              </h4>
              <p className="text-xs text-theme-textSecondary max-w-md mx-auto">
                Extracting methodology, sample size, empirical findings, and synthesizing into 8 academic sections.
              </p>
            </div>
          ) : !currentSummary ? (
            <div className="glass-card p-12 rounded-2xl border border-theme-border text-center space-y-3">
              <FileText className="w-12 h-12 text-theme-textSecondary mx-auto opacity-40" />
              <h4 className="font-heading font-bold text-base text-theme-text">No Paper Analyzed</h4>
              <p className="text-xs text-theme-textSecondary max-w-sm mx-auto">
                Upload a research paper above or select one from your library to view the full 8-card breakdown.
              </p>
            </div>
          ) : (
            <>
              {/* 8 Accordion Sections */}
              <div className="space-y-3">
                {accordionItems.map((item) => {
                  const isOpen = openSections[item.key];
                  return (
                    <div
                      key={item.key}
                      className="glass-card rounded-xl border border-theme-border overflow-hidden transition-all"
                    >
                      <button
                        onClick={() => toggleSection(item.key)}
                        className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-theme-glass transition-colors"
                      >
                        <span className="text-xs sm:text-sm font-heading font-bold text-theme-text">
                          {item.label}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-theme-textSecondary" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-theme-textSecondary" />
                        )}
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="px-5 pb-4 pt-1 border-t border-theme-border text-xs sm:text-sm text-theme-textSecondary leading-relaxed"
                          >
                            {item.isList ? (
                              <ul className="space-y-2 pl-4 list-disc marker:text-purple-400">
                                {Array.isArray(item.content) ? (
                                  item.content.map((point, i) => <li key={i}>{point}</li>)
                                ) : (
                                  <li>{item.content}</li>
                                )}
                              </ul>
                            ) : (
                              <p className="whitespace-pre-wrap">{item.content}</p>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              {/* Follow-up Q&A Box (RAG Powered) */}
              <div className="glass-card p-6 rounded-2xl border border-theme-border space-y-4">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <h4 className="font-heading font-bold text-sm text-theme-text">
                    Ask a question about this paper (RAG Grounded)
                  </h4>
                </div>

                {qaList.length > 0 && (
                  <div className="space-y-3 pt-2">
                    {qaList.map((qa, i) => (
                      <div key={i} className="p-4 rounded-xl bg-theme-surface border border-theme-border space-y-2">
                        <p className="text-xs font-bold text-purple-400">Q: {qa.question}</p>
                        <div className="text-xs text-theme-textSecondary leading-relaxed pl-3 border-l-2 border-purple-500/40">
                          {qa.answer}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAsk} className="flex items-center space-x-2 pt-2">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask anything specific about the methodology or results..."
                    disabled={isAsking}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-theme-card border border-theme-border text-xs text-theme-text placeholder-theme-textSecondary/60 focus:outline-none focus:border-purple-500 transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!question.trim() || isAsking}
                    className="gradient-btn px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 disabled:opacity-40"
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
