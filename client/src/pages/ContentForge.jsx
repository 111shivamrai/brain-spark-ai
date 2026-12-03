import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, prism } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {
  Code2,
  Video,
  FileText,
  Linkedin,
  Mail,
  Hash,
  BookOpen,
  ShoppingBag,
  Briefcase,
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
  { id: 'code', label: 'Code', icon: Code2, accent: '#D97706' },
  { id: 'youtube_script', label: 'YouTube Script', icon: Video },
  { id: 'blog_post', label: 'Blog Post', icon: FileText },
  { id: 'linkedin_post', label: 'LinkedIn Post', icon: Linkedin },
  { id: 'cold_email', label: 'Cold Email', icon: Mail },
  { id: 'social_caption', label: 'Caption', icon: Hash },
  { id: 'short_story', label: 'Short Story', icon: BookOpen },
  { id: 'product_description', label: 'Product Description', icon: ShoppingBag },
  { id: 'resume_cover_letter', label: 'Resume & Cover Letter', icon: Briefcase },
  { id: 'ad_copy', label: 'Ad Copy', icon: Megaphone },
];

const TONES = ['Professional', 'Casual', 'Funny', 'Inspiring', 'Persuasive'];
const LENGTHS = ['Short', 'Medium', 'Long'];

const ScriptRenderer = ({ text }) => {
  const parts = String(text).split(/(\[[A-Z0-9\s\-_:]+\])/g);
  return (
    <div className="text-[15px] leading-[1.9] text-theme-text whitespace-pre-wrap">
      {parts.map((part, i) => {
        if (/^\[PAUSE\]$/i.test(part)) {
          return (
            <span
              key={i}
              className="inline-block mx-1 px-2 py-0.5 rounded-[4px] text-[11px] font-mono font-semibold bg-[#0D9488]/15 text-[#0D9488]"
            >
              {part}
            </span>
          );
        }
        if (/^\[.+\]$/.test(part)) {
          return (
            <span
              key={i}
              className="inline-block mx-1 px-2 py-0.5 rounded-[4px] text-[11px] font-mono font-semibold bg-[#D97706]/15 text-[#D97706]"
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
  const topicRef = useRef(null);

  const applyQuickStart = (typeId) => {
    setSelectedType(typeId);
    setTone('Professional');
    setLength('Medium');
    setTimeout(() => topicRef.current?.focus(), 50);
  };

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
      toast.success('Removed from saved.');
    } catch {
      toast.error('Could not delete item.');
    }
  };

  const renderContentBody = (item) => {
    if (!item?.output) return null;

    if (item.type === 'code') {
      const cleaned = item.output.replace(/^```[\w]*\n?/, '').replace(/```$/, '');
      return (
        <div className="relative rounded-[8px] overflow-hidden border border-theme-border">
          <button
            type="button"
            onClick={() => handleCopy(cleaned)}
            className="btn-ghost absolute top-3 right-3 z-10 px-2.5 py-1 text-[11px] font-medium bg-theme-s1 inline-flex items-center space-x-1"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <SyntaxHighlighter
            language="javascript"
            style={isDark ? oneDark : prism}
            customStyle={{
              margin: 0,
              padding: '1.25rem',
              fontSize: '13px',
              fontFamily: 'JetBrains Mono, monospace',
              borderRadius: '8px',
            }}
          >
            {cleaned}
          </SyntaxHighlighter>
        </div>
      );
    }

    if (item.type === 'youtube_script') {
      return <ScriptRenderer text={item.output} />;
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="max-w-[1120px] mx-auto px-5 sm:px-8 py-8 space-y-10"
    >
      <div>
        <h1 className="font-heading font-bold text-[24px] text-theme-text">ContentForge</h1>
        <p className="text-[14px] text-theme-textSecondary mt-1">
          Pick a format, set your tone, and generate usable output.
        </p>
      </div>

      {/* Left 38% (5 cols) | Right 62% (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-5 surface-card rounded-[10px] p-6 space-y-5"
        >
          {/* QUICK START */}
          <div>
            <div className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-theme-textSecondary mb-2">
              QUICK START
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => applyQuickStart('cold_email')}
                className="px-2.5 py-2 rounded-[7px] border border-theme-border hover:border-[#2563EB] text-[12px] font-medium text-theme-text inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Zap className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Cold Email</span>
              </button>
              <button
                type="button"
                onClick={() => applyQuickStart('code')}
                className="px-2.5 py-2 rounded-[7px] border border-theme-border hover:border-[#2563EB] text-[12px] font-medium text-theme-text inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Code2 className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Write Code</span>
              </button>
              <button
                type="button"
                onClick={() => applyQuickStart('blog_post')}
                className="px-2.5 py-2 rounded-[7px] border border-theme-border hover:border-[#2563EB] text-[12px] font-medium text-theme-text inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>Blog Post</span>
              </button>
            </div>
          </div>

          <div className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-theme-textSecondary pt-1">
            CONFIGURE
          </div>

          {/* Custom Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="input-field w-full px-3.5 py-2.5 flex items-center justify-between text-[14px]"
            >
              <span className="flex items-center space-x-2.5">
                <ActiveIcon
                  className="w-4 h-4"
                  style={{ color: activeTypeObj.accent || '#D97706' }}
                />
                <span className="font-medium text-theme-text">{activeTypeObj.label}</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-theme-textSecondary transition-transform ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 right-0 mt-1.5 z-30 surface-card rounded-[8px] py-1 max-h-64 overflow-y-auto">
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
                      className="w-full px-3.5 py-2 text-left text-[13px] flex items-center justify-between hover:bg-theme-s2 transition-colors"
                    >
                      <span className="flex items-center space-x-2.5">
                        <Icon
                          className="w-4 h-4"
                          style={{ color: typeObj.accent || 'var(--color-text-secondary)' }}
                        />
                        <span className={isSel ? 'font-semibold text-theme-text' : 'text-theme-textSecondary'}>
                          {typeObj.label}
                        </span>
                      </span>
                      {isSel && <span className="w-2 h-2 rounded-full bg-[#2563EB]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Topic */}
          <textarea
            ref={topicRef}
            rows={3}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Describe what you want..."
            className="input-field w-full px-3.5 py-2.5 text-[14px] resize-none"
          />

          {/* Language / Audience */}
          {selectedType === 'code' ? (
            <input
              type="text"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              placeholder="Language / Framework"
              className="input-field w-full px-3.5 py-2 text-[14px]"
            />
          ) : (
            <input
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="Target audience"
              className="input-field w-full px-3.5 py-2 text-[14px]"
            />
          )}

          {/* Tone Chips */}
          <div className="flex flex-wrap gap-2">
            {TONES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTone(t)}
                className={`px-3 py-1.5 rounded-[7px] text-[12px] font-medium transition-colors ${
                  tone === t
                    ? 'bg-[#2563EB] text-white border border-transparent'
                    : 'bg-theme-s2 text-theme-textSecondary border border-theme-border hover:text-theme-text'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Length: 3 Segmented Buttons */}
          <div className="grid grid-cols-3 gap-2">
            {LENGTHS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLength(l)}
                className={`py-2 rounded-[6px] text-[12px] font-medium border transition-colors ${
                  length === l
                    ? 'bg-theme-s3 text-theme-text border-theme-borderHover'
                    : 'bg-theme-s2 text-theme-textSecondary border-theme-border hover:text-theme-text'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {/* Generate Button */}
          <button
            type="submit"
            disabled={!topic.trim() || isGenerating}
            className="btn-primary w-full py-3 text-[14px] font-semibold flex items-center justify-center space-x-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Generate</span>
              </>
            )}
          </button>
        </form>

        {/* Right Panel: Output */}
        <div className="lg:col-span-7 surface-card rounded-[10px] p-6 sm:p-8 min-h-[440px] flex flex-col">
          {!generatedOutput ? (
            <div className="flex-1 flex flex-col justify-center space-y-4 py-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-theme-textSecondary">
                Example outputs
              </p>
              <div className="grid grid-cols-1 gap-3">
                <div className="relative bg-theme-s2 border border-theme-border rounded-[8px] p-4 overflow-hidden">
                  <span className="text-[11px] font-semibold text-[#D97706] uppercase">Cold Email</span>
                  <p className="mt-1.5 text-[13px] text-theme-text leading-relaxed">
                    Subject: Quick question about your onboarding flow — I noticed new signups hit
                    two manual steps before reaching the dashboard...
                  </p>
                  <div className="mt-2 text-[11px] text-theme-textMuted">Generated with ContentForge</div>
                </div>

                <div className="relative bg-theme-s2 border border-theme-border rounded-[8px] p-4 overflow-hidden">
                  <span className="text-[11px] font-semibold text-[#2563EB] uppercase">Python Code</span>
                  <pre className="mt-1.5 font-mono text-[12px] text-theme-text leading-relaxed overflow-hidden">
{`def sliding_window_limit(redis, key, limit=60):
    now = time.time()
    redis.zremrangebyscore(key, 0, now - 60)`}
                  </pre>
                  <div className="mt-2 text-[11px] text-theme-textMuted">Generated with ContentForge</div>
                </div>

                <div className="relative bg-theme-s2 border border-theme-border rounded-[8px] p-4 overflow-hidden">
                  <span className="text-[11px] font-semibold text-[#0D9488] uppercase">Blog Intro</span>
                  <p className="mt-1.5 text-[13px] text-theme-text leading-relaxed">
                    Most engineering teams measure latency by averages. That hides the 1% of
                    requests that actually make users close the tab...
                  </p>
                  <div className="mt-2 text-[11px] text-theme-textMuted">Generated with ContentForge</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#D97706]/15 text-[#D97706]">
                  {CONTENT_TYPES.find((t) => t.id === generatedOutput.type)?.label ||
                    generatedOutput.type}
                </span>
                <span className="text-[12px] text-theme-textMuted">{wordCount} words</span>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pb-3 border-b border-theme-border">
                <button
                  type="button"
                  onClick={() => handleCopy()}
                  className="btn-ghost px-3 py-1.5 text-[12px] font-medium inline-flex items-center space-x-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toast.success('Saved below.')}
                  className="btn-ghost px-3 py-1.5 text-[12px] font-medium inline-flex items-center space-x-1.5"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="btn-ghost px-3 py-1.5 text-[12px] font-medium inline-flex items-center space-x-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="btn-ghost px-3 py-1.5 text-[12px] font-medium inline-flex items-center space-x-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Regenerate</span>
                </button>
              </div>

              <div className="pt-2">{renderContentBody(generatedOutput)}</div>
            </div>
          )}
        </div>
      </div>

      {/* Saved Library */}
      {savedLibrary.length > 0 && (
        <div className="pt-6 border-t border-theme-border space-y-4">
          <h2 className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-theme-textSecondary">
            SAVED
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedLibrary.map((item) => (
              <div
                key={item.id}
                className="surface-card surface-card-hover rounded-[8px] p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#D97706]/15 text-[#D97706] mb-2">
                    {CONTENT_TYPES.find((t) => t.id === item.type)?.label || item.type}
                  </span>
                  <h3 className="font-heading font-semibold text-[14px] text-theme-text truncate">
                    {item.topic}
                  </h3>
                  <p className="text-[12px] text-theme-textMuted mt-1">
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recently'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-theme-border">
                  <button
                    type="button"
                    onClick={() => setModalItem(item)}
                    className="text-[12px] font-semibold text-[#2563EB] hover:underline"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSaved(item.id)}
                    className="text-[12px] text-theme-textSecondary hover:text-[#E11D48] inline-flex items-center space-x-1"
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
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="surface-card rounded-[12px] max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-[#D97706] uppercase">
                    {modalItem.type}
                  </span>
                  <h3 className="font-heading font-semibold text-[18px] text-theme-text">
                    {modalItem.topic}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalItem(null)}
                  className="p-1.5 text-theme-textSecondary hover:text-theme-text"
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
