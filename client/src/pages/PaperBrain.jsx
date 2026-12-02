import React, { useState, useEffect, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import {
  FileText,
  UploadCloud,
  ChevronDown,
  Download,
  Copy,
  Check,
  SendHorizontal,
  X,
  Trash2,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

const SECTIONS = [
  { key: 'title', num: 1, label: 'Title & Authors' },
  { key: 'plain_summary', num: 2, label: 'Plain English Summary' },
  { key: 'problem', num: 3, label: 'Problem & Research Gap' },
  { key: 'methodology', num: 4, label: 'Methodology' },
  { key: 'key_findings', num: 5, label: 'Key Findings' },
  { key: 'limitations', num: 6, label: 'Limitations' },
  { key: 'applications', num: 7, label: 'Applications' },
  { key: 'conclusion', num: 8, label: 'Conclusion' },
];

export const PaperBrain = () => {
  const { user } = useAuthStore();
  const [papers, setPapers] = useState([]);
  const [loadingPapers, setLoadingPapers] = useState(true);
  const [selectedPaperId, setSelectedPaperId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [currentSummary, setCurrentSummary] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeStage, setAnalyzeStage] = useState(0);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const [openSections, setOpenSections] = useState({
    title: true,
    plain_summary: true,
    problem: false,
    methodology: false,
    key_findings: true,
    limitations: false,
    applications: false,
    conclusion: false,
  });

  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [qaList, setQaList] = useState([]);
  const qaInputRef = useRef(null);

  useEffect(() => {
    if (!user?.uid) {
      setLoadingPapers(false);
      return;
    }
    loadPapers();
  }, [user]);

  useEffect(() => {
    if (!isUploading && !isAnalyzing) {
      setAnalyzeStage(0);
      return;
    }
    setAnalyzeStage(1);
    const t1 = setTimeout(() => setAnalyzeStage(2), 1400);
    const t2 = setTimeout(() => setAnalyzeStage(3), 2800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isUploading, isAnalyzing]);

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
    } finally {
      setLoadingPapers(false);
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
        runPaperAnalysis(paperId);
      }
    } catch {
      toast.error('Could not load paper summary.');
    }
  };

  const onDrop = (acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        toast.error('Only PDF files are supported.');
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

  const runPaperAnalysis = async (paperId) => {
    setIsAnalyzing(true);
    try {
      const res = await api.post(`/paper/analyze/${paperId}`);
      if (res.data.success && res.data.summary) {
        setCurrentSummary(res.data.summary);
        loadPapers();
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not analyze this paper.');
    } finally {
      setIsAnalyzing(false);
    }
  };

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
        setIsUploading(false);
        await runPaperAnalysis(uploadRes.data.paperId);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!question.trim() || !selectedPaperId || isAsking) return;

    const qText = question.trim();
    setQuestion('');
    setIsAsking(true);

    try {
      const res = await api.post('/paper/ask', {
        paperId: selectedPaperId,
        question: qText,
      });
      if (res.data.success) {
        setQaList((prev) => [
          ...prev,
          { question: qText, answer: res.data.answer },
        ]);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not answer that question.');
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
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `PaperBrain_${selectedPaperId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      toast.error('PDF download failed.');
    }
  };

  const handleCopySummary = () => {
    if (!currentSummary) return;
    const text = SECTIONS.map((s) => {
      const val = currentSummary[s.key];
      const formatted = Array.isArray(val) ? val.map((v) => `- ${v}`).join('\n') : val;
      return `${s.num}. ${s.label}\n${formatted || ''}`;
    }).join('\n\n');
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleDeletePaper = async (e, id) => {
    e.stopPropagation();
    try {
      await api.delete(`/paper/${id}`);
      const next = papers.filter((p) => p.id !== id);
      setPapers(next);
      if (selectedPaperId === id) {
        setSelectedPaperId(null);
        setCurrentSummary(null);
      }
    } catch {
      toast.error('Could not remove paper.');
    }
  };

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderSectionBody = (key, value) => {
    if (!value) {
      return <p className="text-[14px] text-theme-textSecondary">No data extracted for this section.</p>;
    }

    if (key === 'key_findings') {
      const items = Array.isArray(value)
        ? value
        : String(value)
            .split(/\n|•|- /)
            .map((s) => s.trim())
            .filter(Boolean);
      return (
        <ul className="space-y-2.5">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start space-x-2.5 text-[15px] leading-[1.8] text-theme-text">
              <Check className="w-4 h-4 text-theme-primary shrink-0 mt-1.5" />
              <span>{typeof item === 'string' ? item : JSON.stringify(item)}</span>
            </li>
          ))}
        </ul>
      );
    }

    if (key === 'applications') {
      const items = Array.isArray(value)
        ? value
        : String(value)
            .split(/\n/)
            .map((s) => s.replace(/^\d+\.\s*/, '').trim())
            .filter(Boolean);
      return (
        <div className="flex sm:grid sm:grid-cols-3 gap-3 overflow-x-auto pb-2 sm:pb-0">
          {items.map((app, idx) => {
            const parts = String(app).split(':');
            const title = parts.length > 1 ? parts[0] : `Application ${idx + 1}`;
            const desc = parts.length > 1 ? parts.slice(1).join(':').trim() : app;
            return (
              <div
                key={idx}
                className="min-w-[220px] sm:min-w-0 p-4 rounded-xl bg-theme-bg1 border border-theme-border"
              >
                <div className="text-[11px] font-mono text-[#00D8FF] mb-1">
                  0{idx + 1}
                </div>
                <div className="font-heading font-semibold text-[14px] text-theme-text mb-1">
                  {title}
                </div>
                <p className="text-[13px] text-theme-textSecondary leading-relaxed line-clamp-2">
                  {desc}
                </p>
              </div>
            );
          })}
        </div>
      );
    }

    return (
      <p className="text-[15px] text-theme-text leading-[1.8] whitespace-pre-line">
        {Array.isArray(value) ? value.join('\n') : String(value)}
      </p>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-[24px] text-theme-text">
            PaperBrain
          </h1>
          <p className="text-[14px] text-theme-textSecondary mt-1">
            Upload a paper. You get an eight-section breakdown and follow-up Q&amp;A.
          </p>
        </div>

        {papers.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {papers.slice(0, 4).map((p) => (
              <div
                key={p.id}
                onClick={() => handleSelectPaper(p.id)}
                className={`cursor-pointer px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center space-x-2 shrink-0 transition-colors ${
                  selectedPaperId === p.id
                    ? 'border-[#00D8FF] bg-[#00D8FF]/10 text-theme-text'
                    : 'border-theme-border bg-theme-bg2 text-theme-textSecondary hover:text-theme-text'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-[#00D8FF]" />
                <span className="max-w-[120px] truncate">{p.fileName}</span>
                <button
                  type="button"
                  onClick={(e) => handleDeletePaper(e, p.id)}
                  className="text-theme-textMuted hover:text-[#FF6B9D]"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Zone or Analyzing Stages */}
      {isUploading || isAnalyzing ? (
        <div className="surface-card rounded-2xl p-8 space-y-4">
          <div
            className={`flex items-center space-x-3 text-[15px] transition-opacity duration-300 ${
              analyzeStage === 1 ? 'text-theme-text font-medium opacity-100' : 'text-theme-textSecondary opacity-50'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${analyzeStage === 1 ? 'bg-[#00D8FF] animate-pulse' : 'bg-theme-success'}`} />
            <span>📖 Reading your document...</span>
          </div>
          <div
            className={`flex items-center space-x-3 text-[15px] transition-opacity duration-300 ${
              analyzeStage === 2 ? 'text-theme-text font-medium opacity-100' : analyzeStage > 2 ? 'text-theme-textSecondary opacity-50' : 'text-theme-textMuted opacity-40'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${analyzeStage === 2 ? 'bg-[#00D8FF] animate-pulse' : analyzeStage > 2 ? 'bg-theme-success' : 'bg-theme-border'}`} />
            <span>🔬 Identifying sections...</span>
          </div>
          <div
            className={`flex items-center space-x-3 text-[15px] transition-opacity duration-300 ${
              analyzeStage === 3 ? 'text-theme-text font-medium opacity-100' : 'text-theme-textMuted opacity-40'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${analyzeStage === 3 ? 'bg-[#00D8FF] animate-pulse' : 'bg-theme-border'}`} />
            <span>✍️ Generating analysis...</span>
          </div>
        </div>
      ) : selectedFile ? (
        <div className="surface-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#00D8FF]/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-[#00D8FF]" />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-theme-text">{selectedFile.name}</p>
              <p className="text-[12px] text-theme-textSecondary">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · PDF
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setSelectedFile(null)}
              className="btn-ghost px-3 py-2 rounded-lg text-xs font-medium inline-flex items-center space-x-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
            <button
              type="button"
              onClick={handleUploadAndAnalyze}
              className="btn-primary px-5 py-2 rounded-lg text-xs font-semibold"
            >
              Analyze Paper →
            </button>
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`h-[180px] rounded-[16px] border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
            isDragActive
              ? 'border-solid border-theme-primary bg-theme-codeBg'
              : 'border-[#7C6FFF]/30 hover:border-solid hover:border-theme-primary hover:bg-theme-codeBg'
          }`}
        >
          <input {...getInputProps()} />
          <UploadCloud className="w-8 h-8 text-theme-textSecondary mb-2.5" />
          <p className="text-[15px] text-theme-textSecondary">
            Drop a PDF here, or click to browse
          </p>
          <p className="text-[12px] text-theme-textSecondary mt-1">
            Max 20MB · PDF files only
          </p>
        </div>
      )}

      {/* Results Loading Skeleton */}
      {loadingPapers && !currentSummary && (
        <div className="space-y-3">
          <div className="h-14 rounded-xl skeleton" />
          <div className="h-14 rounded-xl skeleton" />
          <div className="h-14 rounded-xl skeleton" />
        </div>
      )}

      {/* 8 Accordion Sections */}
      {currentSummary && !isAnalyzing && (
        <div className="space-y-8">
          <div className="surface-card rounded-2xl overflow-hidden divide-y divide-theme-border">
            {SECTIONS.map((sec) => {
              const isOpen = openSections[sec.key];
              return (
                <div key={sec.key}>
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.key)}
                    className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-black/[0.015] dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center space-x-3.5">
                      <span
                        className={`w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 transition-colors ${
                          isOpen
                            ? 'bg-theme-primary text-white'
                            : 'bg-theme-bg1 border border-theme-border text-theme-textSecondary'
                        }`}
                      >
                        {sec.num}
                      </span>
                      <span className="font-heading font-semibold text-[15px] text-theme-text">
                        {sec.label}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-theme-textSecondary transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      isOpen ? 'max-h-[1200px] opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <div className="px-6 pb-6 pt-1 pl-16">
                      {renderSectionBody(sec.key, currentSummary[sec.key])}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Row Below Results */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopySummary}
                className="btn-ghost px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center space-x-1.5"
              >
                {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSummary ? 'Copied' : 'Copy Summary'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                className="btn-ghost px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrentSummary(null);
                  setSelectedPaperId(null);
                  setSelectedFile(null);
                }}
                className="text-xs font-medium text-theme-textSecondary hover:text-theme-text px-2 py-1"
              >
                Analyze Another
              </button>
            </div>

            <button
              type="button"
              onClick={() => qaInputRef.current?.focus()}
              className="text-xs font-semibold text-theme-primary hover:underline"
            >
              Ask a question about this paper →
            </button>
          </div>

          {/* Follow-up Q&A */}
          <div className="pt-6 border-t border-theme-border space-y-5">
            <h3 className="font-heading font-semibold text-[16px] text-theme-text">
              Ask about this paper
            </h3>

            <form onSubmit={handleAskQuestion} className="flex items-center space-x-3">
              <input
                ref={qaInputRef}
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a specific question about the findings or methods..."
                disabled={isAsking}
                className="input-field flex-1 px-4 py-2.5 rounded-[12px] text-[14px]"
              />
              <button
                type="submit"
                disabled={!question.trim() || isAsking}
                className="btn-primary w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 disabled:opacity-40"
              >
                <SendHorizontal className="w-4 h-4" />
              </button>
            </form>

            {qaList.length > 0 && (
              <div className="space-y-4">
                {qaList.map((qa, i) => (
                  <div key={i} className="space-y-2">
                    <p className="text-[13px] font-semibold text-theme-text">
                      Q: {qa.question}
                    </p>
                    <div className="p-4 rounded-xl bg-theme-tagBg border border-theme-border border-l-[3px] border-l-[#00D8FF] text-[14px] leading-[1.75] text-theme-text">
                      {qa.answer}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};
