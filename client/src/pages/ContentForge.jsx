import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {
  Code,
  Video,
  FileText,
  Linkedin,
  Mail,
  Share2,
  BookOpen,
  ShoppingBag,
  UserCheck,
  Megaphone,
  Copy,
  RotateCcw,
  Download,
  Bookmark,
  Check,
  Loader2,
  Trash2,
  Zap,
  ChevronDown,
  X,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useThemeStore } from '../store/useThemeStore.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

const CONTENT_TYPES = [
  { id: 'code', label: 'Code & Architecture', icon: Code },
  { id: 'youtube_script', label: 'YouTube Video Script', icon: Video },
  { id: 'blog_post', label: 'SEO Blog Post / Article', icon: FileText },
  { id: 'linkedin_post', label: 'LinkedIn Post', icon: Linkedin },
  { id: 'cold_email', label: 'High-Converting Cold Email', icon: Mail },
  { id: 'social_caption', label: 'Social Media Caption', icon: Share2 },
  { id: 'short_story', label: 'Creative Fiction Story', icon: BookOpen },
  { id: 'product_description', label: 'Product Copywriting', icon: ShoppingBag },
  { id: 'resume_cover_letter', label: 'Resume & Cover Letter', icon: UserCheck },
  { id: 'ad_copy', label: 'Marketing Ad Copy', icon: Megaphone },
];

const TONES = ['Professional', 'Casual', 'Funny', 'Inspiring', 'Persuasive'];
const LENGTHS = ['Short', 'Medium', 'Long'];

const ScriptBlock = ({ text }) => {
  const parts = String(text).split(/(\[[A-Z0-9\s\-_:]+\])/g);
  return (
    <div className="text-[15px] leading-[1.9] text-theme-text whitespace-pre-wrap">
      {parts.map((part, i) => {
        if (/^\[PAUSE\]$/i.test(part)) {
          return (
            <span
              key={i}
              className="inline-block mx-1 px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-[#00D8FF]/15 text-[#00D8FF]"
            >
              {part}
            </span>
          );
        }
        if (/^\[.+\]$/.test(part)) {
          return (
            <span
              key={i}
              className="inline-block mx-1 px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-[#F59E0B]/15 text-[#F59E0B]"
            >
              {part}
            </span>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </div>
  );
};

export const ContentForge = () => {
  const { user } = useAuthStore();
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  const [selectedType, setSelectedType] = useState('code');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('Professional');
  const [audience, setAudience] = useState('Software Engineers');
  const [length, setLength] = useState('Medium');
  const [language, setLanguage] = useState('TypeScript / Node.js');

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedOutput, setGeneratedOutput] = useState(null);
  const [copied, setCopied] = useState(false);
  const [savedLibrary, setSavedLibrary] = useState([]);
  const [modalItem, setModalItem] = useState(null);

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (!user?.uid) return;
    loadSavedContent();
  }, [user]);

  const loadSavedContent = async () => {
    try {
      const res = await api.get(`/content/saved/${user.uid}`);
      if (res.data.success && Array.isArray(res.data.items)) {
        setSavedLibrary(res.data.items);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleGenerate = async (e) => {
    e?.preventDefault();
    if (!topic.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const res = await api.post('/content/generate', {
        type: selectedType,
        topic: topic.trim(),
        tone: tone.toLowerCase(),
        audience,
        length: length.toLowerCase(),
        language,
      });

      if (res.data.success && res.data.content) {
        setGeneratedOutput(res.data.content);
        await loadSavedContent();
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not generate content.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (textToCopy) => {
    const val = textToCopy || generatedOutput?.output;
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!generatedOutput?.output) return;
    const blob = new Blob([generatedOutput.output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${generatedOutput.type || 'content'}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleDeleteSaved = async (id) => {
    try {
      await api.delete(`/content/${id}`);
      setSavedLibrary((prev) => prev.filter((item) => item.id !== id));
      toast.success('Removed from library.');
    } catch {
      toast.error('Could not delete item.');
    }
  };

  const renderContentBody = (item) => {
    if (!item?.output) return null;

    if (item.type === 'code') {
      const cleaned = item.output.replace(/^```[\w]*\n?/, '').replace(/```$/, '');
      return (
        <div className="relative rounded-xl overflow-hidden border border-theme-border">
          <button
            type="button"
            onClick={() => handleCopy(cleaned)}
            className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-md bg-theme-bg2/90 border border-theme-border text-[11px] font-medium text-theme-text hover:border-theme-primary inline-flex items-center space-x-1"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <SyntaxHighlighter
            language="javascript"
            style={isDark ? oneDark : oneLight}
            customStyle={{
              margin: 0,
              padding: '1.25rem',
              fontSize: '13px',
              fontFamily: 'JetBrains Mono, monospace',
              borderRadius: '0.75rem',
            }}
          >
            {cleaned}
          </SyntaxHighlighter>
        </div>
      );
    }

    if (item.type === 'youtube_script') {
      return <ScriptBlock text={item.output} />;
    }

    if (item.type === 'blog_post' || item.type === 'short_story' || item.type === 'resume_cover_letter') {
      return (
        <div className="markdown-body text-theme-text">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.output}</ReactMarkdown>
        </div>
      );
    }

    return (
      <div className="text-[15px] text-theme-text leading-[1.9] whitespace-pre-wrap">
        {item.output}
      </div>
    );
  };

  const activeTypeObj = CONTENT_TYPES.find((t) => t.id === selectedType) || CONTENT_TYPES[0];
  const ActiveIcon = activeTypeObj.icon;

  const wordCount = generatedOutput?.output
    ? generatedOutput.output.trim().split(/\s+/).length
    : 0;
  const readMins = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-10"
    >
      <div>
        <h1 className="font-heading font-bold text-[24px] text-theme-text">
          ContentForge
        </h1>
        <p className="text-[14px] text-theme-textSecondary mt-1">
          Pick a format, set your tone, and get ready-to-use copy or code.
        </p>
      </div>

      {/* Main Split: Left 38% (5 cols) | Right 62% (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: Controls */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-5"
        >
          <div className="font-sans font-semibold text-[13px] uppercase tracking-[0.05em] text-theme-textSecondary">
            ✍️ Configure
          </div>

          {/* Custom Content Type Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <label className="block text-[12px] font-medium text-theme-textSecondary mb-1.5">
              Format
            </label>
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="input-field w-full px-3.5 py-2.5 flex items-center justify-between text-[14px]"
            >
              <span className="flex items-center space-x-2.5">
                <ActiveIcon className="w-4 h-4 text-[#F59E0B]" />
                <span className="font-medium text-theme-text">{activeTypeObj.label}</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-theme-textSecondary transition-transform ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 right-0 mt-1.5 z-30 surface-card rounded-xl py-1.5 max-h-64 overflow-y-auto shadow-xl">
                {CONTENT_TYPES.map((typeObj) => {
                  const Icon = typeObj.icon;
                  const isSel = selectedType === typeObj.id;
                  return (
                    <button
                      key={typeObj.id}
                      type="button"
                      onClick={() => {
                        setSelectedType(typeObj.id);
                        setDropdownOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-[13px] flex items-center justify-between hover:bg-theme-codeBg transition-colors"
                    >
                      <span className="flex items-center space-x-2.5">
                        <Icon className="w-4 h-4 text-theme-textSecondary" />
                        <span className={isSel ? 'font-semibold text-theme-text' : 'text-theme-textSecondary'}>
                          {typeObj.label}
                        </span>
                      </span>
                      {isSel && <Check className="w-4 h-4 text-theme-primary" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Topic */}
          <div>
            <label className="block text-[12px] font-medium text-theme-textSecondary mb-1.5">
              Topic or prompt
            </label>
            <textarea
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={
                selectedType === 'code'
                  ? 'e.g. Rate limiter middleware for Express using Redis sliding window'
                  : 'e.g. Cold email to SaaS founders offering an AI onboarding audit'
              }
              className="input-field w-full px-3.5 py-2.5 text-[14px] resize-none"
            />
          </div>

          {/* Language / Audience */}
          {selectedType === 'code' ? (
            <div>
              <label className="block text-[12px] font-medium text-theme-textSecondary mb-1.5">
                Language / Stack
              </label>
              <input
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="input-field w-full px-3.5 py-2 text-[14px]"
              />
            </div>
          ) : (
            <div>
              <label className="block text-[12px] font-medium text-theme-textSecondary mb-1.5">
                Target audience
              </label>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="input-field w-full px-3.5 py-2 text-[14px]"
              />
            </div>
          )}

          {/* Tone Selector (5 horizontal chips) */}
          <div>
            <label className="block text-[12px] font-medium text-theme-textSecondary mb-2">
              Tone
            </label>
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    tone === t
                      ? 'bg-theme-primary text-white border border-transparent'
                      : 'bg-theme-codeBg text-theme-textSecondary border border-theme-border hover:text-theme-text'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Length Selector (3 segmented buttons) */}
          <div>
            <label className="block text-[12px] font-medium text-theme-textSecondary mb-2">
              Length
            </label>
            <div className="grid grid-cols-3 gap-2">
              {LENGTHS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLength(l)}
                  className={`py-2 rounded-lg text-xs font-medium transition-colors ${
                    length === l
                      ? 'bg-theme-primary text-white'
                      : 'bg-theme-bg2 border border-theme-border text-theme-textSecondary hover:text-theme-text'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <button
            type="submit"
            disabled={!topic.trim() || isGenerating}
            className="btn-primary w-full py-4 rounded-xl text-[15px] font-semibold flex items-center justify-center space-x-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-white" />
                <span>Generate</span>
              </>
            )}
          </button>
        </form>

        {/* RIGHT PANEL: Output */}
        <div className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-8 min-h-[460px] flex flex-col">
          {!generatedOutput ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
              <FileText className="w-12 h-12 text-theme-textSecondary opacity-60 mb-3" />
              <p className="text-[15px] text-theme-textSecondary">
                Your generated content will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Content Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-theme-border">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F59E0B]/15 text-[#F59E0B]">
                  {CONTENT_TYPES.find((t) => t.id === generatedOutput.type)?.label ||
                    generatedOutput.type}
                </span>
                <span className="text-[12px] text-theme-textSecondary">
                  {wordCount} words · {readMins} min read
                </span>
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy()}
                  className="btn-ghost px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center space-x-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toast.success('Saved to your library below.')}
                  className="btn-ghost px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center space-x-1.5"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="btn-ghost px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center space-x-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="btn-ghost px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center space-x-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Regenerate</span>
                </button>
              </div>

              {/* Content Body */}
              <div className="pt-2">{renderContentBody(generatedOutput)}</div>
            </div>
          )}
        </div>
      </div>

      {/* Saved Library */}
      {savedLibrary.length > 0 && (
        <div className="space-y-4 pt-4">
          <h2 className="font-sans font-semibold text-[13px] uppercase tracking-[0.05em] text-theme-textSecondary">
            Your library
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedLibrary.map((item) => (
              <div
                key={item.id}
                className="surface-card surface-card-hover rounded-xl p-4 flex flex-col justify-between space-y-4"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F59E0B]/15 text-[#F59E0B] mb-2">
                    {CONTENT_TYPES.find((t) => t.id === item.type)?.label || item.type}
                  </span>
                  <h3 className="font-heading font-semibold text-[15px] text-theme-text truncate">
                    {item.topic}
                  </h3>
                  <p className="text-[12px] text-theme-textSecondary mt-1">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString()
                      : 'Recently'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-theme-border">
                  <button
                    type="button"
                    onClick={() => setModalItem(item)}
                    className="text-xs font-semibold text-theme-primary hover:underline"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSaved(item.id)}
                    className="text-xs font-medium text-theme-textSecondary hover:text-[#FF6B9D] inline-flex items-center space-x-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* View Modal */}
      <AnimatePresence>
        {modalItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="surface-card rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-[#F59E0B] uppercase">
                    {modalItem.type}
                  </span>
                  <h3 className="font-heading font-bold text-lg text-theme-text">
                    {modalItem.topic}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalItem(null)}
                  className="p-1.5 rounded-lg text-theme-textSecondary hover:text-theme-text"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto">{renderContentBody(modalItem)}</div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
