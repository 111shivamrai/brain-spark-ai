import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import {
  FileText,
  UploadCloud,
  ChevronDown,
  Download,
  Copy,
  Check,
  CheckCircle2,
  Layers,
  Sparkles,
  SendHorizontal,
  X,
  Trash2,
  Zap,
  Lock,
  Link as LinkIcon,
  Clock,
  Upload,
  Search,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

const SECTIONS = [
  { key: 'title', num: '01', label: 'Title & Authors' },
  { key: 'plain_summary', num: '02', label: 'Plain English Summary' },
  { key: 'problem', num: '03', label: 'Problem Statement' },
  { key: 'methodology', num: '04', label: 'Research Methodology' },
  { key: 'key_findings', num: '05', label: 'Key Findings' },
  { key: 'limitations', num: '06', label: 'Limitations' },
  { key: 'applications', num: '07', label: 'Real-World Applications' },
  { key: 'conclusion', num: '08', label: 'Conclusion & Future Impact' },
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
  const [pdfUrl, setPdfUrl] = useState('');
  const [isFetchingUrl, setIsFetchingUrl] = useState(false);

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

  const handleFetchPdfUrl = async (e) => {
    e.preventDefault();
    if (!pdfUrl.trim()) return;
    setIsFetchingUrl(true);
    try {
      const response = await fetch(pdfUrl.trim());
      if (!response.ok) throw new Error('Could not fetch PDF from URL');
      const blob = await response.blob();
      const fileName = pdfUrl.trim().split('/').pop()?.split('?')[0] || 'remote-paper.pdf';
      const file = new File([blob], fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`, {
        type: 'application/pdf',
      });
      setSelectedFile(file);
      setPdfUrl('');
      toast.success('PDF fetched. Ready to analyze.');
    } catch {
      toast.error('Direct download blocked by remote host. Please download and drop the PDF.');
    } finally {
      setIsFetchingUrl(false);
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
        setQaList((prev) => [...prev, { question: qText, answer: res.data.answer }]);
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
      setPapers((prev) => prev.filter((p) => p.id !== id));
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
            <li key={idx} className="flex items-start space-x-2.5 text-[15px] leading-[1.85] text-theme-text">
              <CheckCircle2 className="w-[14px] h-[14px] text-[#0D9488] shrink-0 mt-1.5" />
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
        <ol className="space-y-2">
          {items.map((app, idx) => (
            <li key={idx} className="flex items-start space-x-2.5 text-[15px] leading-[1.85] text-theme-text">
              <span className="font-mono text-[12px] text-[#0D9488] mt-1">0{idx + 1}.</span>
              <span>{String(app)}</span>
            </li>
          ))}
        </ol>
      );
    }

    return (
      <p className="text-[15px] text-theme-text leading-[1.85] whitespace-pre-line">
        {Array.isArray(value) ? value.join('\n') : String(value)}
      </p>
    );
  };

  const stages = [
    { id: 1, label: 'Reading document...', icon: FileText },
    { id: 2, label: 'Identifying sections...', icon: Layers },
    { id: 3, label: 'Building analysis...', icon: Sparkles },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="max-w-[1120px] mx-auto px-5 sm:px-8 py-8 space-y-8"
    >
      {/* Header */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading font-bold text-[24px] text-theme-text">PaperBrain</h1>
            <p className="text-[14px] text-theme-textSecondary mt-1">
              Upload a PDF for an 8-section breakdown and follow-up Q&amp;A.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-theme-s2 border border-theme-border text-[12px] font-medium text-theme-textSecondary">
            <FileText className="w-3.5 h-3.5 text-[#0D9488]" />
            20MB max
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-theme-s2 border border-theme-border text-[12px] font-medium text-theme-textSecondary">
            <Zap className="w-3.5 h-3.5 text-[#D97706]" />
            ~15 seconds
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-theme-s2 border border-theme-border text-[12px] font-medium text-theme-textSecondary">
            <Lock className="w-3.5 h-3.5 text-[#2563EB]" />
            Stored to your account
          </span>
        </div>
      </div>

      {/* Upload Zone / Selected Row / 3-Stage Analysis */}
      {isUploading || isAnalyzing ? (
        <div className="surface-card rounded-[10px] p-6 space-y-3.5">
          {stages.map((st) => {
            const Icon = st.icon;
            const isDone = analyzeStage > st.id;
            const isActive = analyzeStage === st.id;
            return (
              <div
                key={st.id}
                className={`flex items-center space-x-3 text-[14px] transition-opacity ${
                  isActive
                    ? 'text-theme-text font-medium opacity-100'
                    : isDone
                      ? 'text-[#059669] opacity-90'
                      : 'text-theme-textMuted opacity-40'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                ) : (
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#0D9488] animate-pulse' : ''}`} />
                )}
                <span>{st.label}</span>
              </div>
            );
          })}
        </div>
      ) : selectedFile ? (
        <div className="surface-card rounded-[10px] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <FileText className="w-5 h-5 text-[#0D9488] shrink-0" />
            <div>
              <p className="text-[14px] font-medium text-theme-text">{selectedFile.name}</p>
              <p className="text-[12px] text-theme-textSecondary">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · PDF
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setSelectedFile(null)}
              className="p-1.5 text-theme-textSecondary hover:text-[#E11D48] transition-colors"
              aria-label="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleUploadAndAnalyze}
              className="btn-primary px-4 py-2 text-[13px] font-medium"
            >
              Analyze this paper →
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* 3-Column Upload Options */}
          <div className="bg-theme-s1 border border-theme-border rounded-[12px] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-theme-border">
            {/* Option 1: Upload PDF */}
            <div
              {...getRootProps()}
              className={`p-6 flex flex-col justify-between cursor-pointer transition-colors ${
                isDragActive ? 'bg-[#0D9488]/[0.05]' : 'hover:bg-theme-s2/60'
              }`}
            >
              <input {...getInputProps()} />
              <div>
                <UploadCloud className="w-6 h-6 text-[#0D9488] mb-3" />
                <h2 className="font-sans font-semibold text-[14px] text-theme-text">
                  Upload from device
                </h2>
                <p className="text-[13px] text-theme-textSecondary mt-1">
                  Drag and drop, or click to browse
                </p>
              </div>
              <div className="mt-5">
                <span className="inline-block px-3.5 py-1.5 rounded-[7px] border border-[#0D9488] text-[#0D9488] text-[12px] font-semibold">
                  Browse Files
                </span>
              </div>
            </div>

            {/* Option 2: Paste URL */}
            <form onSubmit={handleFetchPdfUrl} className="p-6 flex flex-col justify-between">
              <div>
                <LinkIcon className="w-6 h-6 text-[#2563EB] mb-3" />
                <h2 className="font-sans font-semibold text-[14px] text-theme-text">
                  Paste a PDF link
                </h2>
                <p className="text-[13px] text-theme-textSecondary mt-1">
                  Direct link to any publicly accessible PDF
                </p>
                <input
                  type="url"
                  value={pdfUrl}
                  onChange={(e) => setPdfUrl(e.target.value)}
                  placeholder="https://..."
                  className="input-field w-full px-3 py-2 text-[13px] mt-3"
                />
              </div>
              <div className="mt-4">
                <button
                  type="submit"
                  disabled={!pdfUrl.trim() || isFetchingUrl}
                  className="px-3.5 py-1.5 rounded-[7px] border border-[#2563EB] text-[#2563EB] text-[12px] font-semibold hover:bg-[#2563EB]/10 transition-colors disabled:opacity-40"
                >
                  {isFetchingUrl ? 'Fetching...' : 'Fetch PDF'}
                </button>
              </div>
            </form>

            {/* Option 3: Recent Papers */}
            <div className="p-6 flex flex-col justify-between">
              <div>
                <Clock className="w-6 h-6 text-[#D97706] mb-3" />
                <h2 className="font-sans font-semibold text-[14px] text-theme-text">
                  Recent papers
                </h2>
                {papers.length === 0 ? (
                  <p className="text-[13px] text-theme-textSecondary mt-1">No papers yet</p>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    {papers.slice(0, 3).map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between text-[12px] gap-2"
                      >
                        <span className="truncate text-theme-text font-medium">{p.fileName}</span>
                        <div className="flex items-center space-x-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleSelectPaper(p.id)}
                            className="text-[#2563EB] font-semibold hover:underline"
                          >
                            Open →
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeletePaper(e, p.id)}
                            className="text-theme-textMuted hover:text-[#E11D48]"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* How It Works Mini Section */}
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 py-2 text-[13px] text-theme-textSecondary">
            <span className="inline-flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#0D9488]" />
              Drop or paste any PDF
            </span>
            <span className="inline-flex items-center gap-2">
              <Search className="w-4 h-4 text-[#0D9488]" />
              Gemini reads all sections
            </span>
            <span className="inline-flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0D9488]" />
              8 structured sections + Q&amp;A
            </span>
          </div>
        </div>
      )}

      {/* Skeleton while loading */}
      {loadingPapers && !currentSummary && (
        <div className="space-y-3">
          <div className="h-14 rounded-[8px] skeleton" />
          <div className="h-14 rounded-[8px] skeleton" />
          <div className="h-14 rounded-[8px] skeleton" />
        </div>
      )}

      {/* Results — Single Containing Card for 8 Accordion Sections */}
      {currentSummary && !isAnalyzing && (
        <div className="space-y-6">
          <div className="bg-theme-s1 border border-theme-border rounded-[10px] overflow-hidden divide-y divide-theme-border">
            {SECTIONS.map((sec) => {
              const isOpen = openSections[sec.key];
              return (
                <div key={sec.key}>
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.key)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-theme-s2 transition-colors"
                  >
                    <div className="flex items-center space-x-3.5">
                      <span className="font-mono text-[11px] text-theme-textMuted">
                        {sec.num}
                      </span>
                      <span
                        className={`font-sans font-semibold text-[14px] ${
                          isOpen ? 'text-[#2563EB]' : 'text-theme-text'
                        }`}
                      >
                        {sec.label}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-theme-textSecondary transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 py-4 bg-theme-s1">
                      {renderSectionBody(sec.key, currentSummary[sec.key])}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopySummary}
              className="btn-ghost px-4 py-2 text-[13px] font-medium inline-flex items-center space-x-1.5"
            >
              {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSummary ? 'Copied' : 'Copy Summary'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="btn-ghost px-4 py-2 text-[13px] font-medium inline-flex items-center space-x-1.5"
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
              className="text-[14px] font-medium text-[#2563EB] hover:underline px-2 py-1"
            >
              Analyze Another
            </button>
          </div>

          {/* Follow-up Q&A */}
          <div className="pt-6 border-t border-theme-border space-y-4">
            <h3 className="font-sans font-semibold text-[14px] text-theme-text">
              Ask a question about this paper
            </h3>

            <form onSubmit={handleAskQuestion} className="flex items-center space-x-2.5">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about the methodology, data, or limitations..."
                disabled={isAsking}
                className="input-field flex-1 px-3.5 py-2.5 text-[14px]"
              />
              <button
                type="submit"
                disabled={!question.trim() || isAsking}
                className="btn-primary px-4 py-2.5 text-[13px] font-medium inline-flex items-center space-x-1.5 disabled:opacity-40"
              >
                <span>Ask</span>
                <SendHorizontal className="w-3.5 h-3.5" />
              </button>
            </form>

            {qaList.length > 0 && (
              <div className="space-y-4 pt-2">
                {qaList.map((qa, i) => (
                  <div key={i} className="space-y-2">
                    <p className="text-[13px] font-semibold text-theme-text">
                      {qa.question}
                    </p>
                    <div className="border border-[#0D9488] bg-theme-s2 rounded-[8px] px-[18px] py-[14px] text-[14px] leading-[1.75] text-theme-text">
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
