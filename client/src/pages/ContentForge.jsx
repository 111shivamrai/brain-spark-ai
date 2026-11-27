import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {
  PenTool,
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
  Clock,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useThemeStore } from '../store/useThemeStore.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

export const ContentForge = () => {
  const { user } = useAuthStore();
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  const contentTypes = [
    { id: 'code', label: 'Code & Architecture', icon: Code },
    { id: 'youtube_script', label: 'YouTube Video Script', icon: Video },
    { id: 'blog_post', label: 'SEO Blog Post / Article', icon: FileText },
    { id: 'linkedin_post', label: 'LinkedIn Viral Post', icon: Linkedin },
    { id: 'cold_email', label: 'High-Converting Cold Email', icon: Mail },
    { id: 'social_caption', label: 'Social Media Caption', icon: Share2 },
    { id: 'short_story', label: 'Creative Fiction Story', icon: BookOpen },
    { id: 'product_description', label: 'Product Copywriting', icon: ShoppingBag },
    { id: 'resume_cover_letter', label: 'Resume & Cover Letter', icon: UserCheck },
    { id: 'ad_copy', label: 'Marketing Ad Copy', icon: Megaphone },
  ];

  const toneOptions = ['professional', 'casual', 'funny', 'inspiring', 'persuasive'];
  const lengthOptions = ['short', 'medium', 'long'];

  // Form state
  const [selectedType, setSelectedType] = useState('code');
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('professional');
  const [audience, setAudience] = useState('Senior Software Engineers');
  const [length, setLength] = useState('medium');
  const [language, setLanguage] = useState('TypeScript / Node.js');

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedOutput, setGeneratedOutput] = useState(null);
  const [copied, setCopied] = useState(false);

  // Library state
  const [savedLibrary, setSavedLibrary] = useState([]);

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
    if (!topic.trim()) {
      toast.error('Please enter a topic or description');
      return;
    }

    setIsGenerating(true);
    try {
      const res = await api.post('/content/generate', {
        type: selectedType,
        topic: topic.trim(),
        tone,
        audience,
        length,
        language,
      });

      if (res.data.success && res.data.content) {
        setGeneratedOutput(res.data.content);
        toast.success('Generated successfully!');
        await loadSavedContent();
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!generatedOutput?.output) return;
    navigator.clipboard.writeText(generatedOutput.output);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!generatedOutput?.output) return;
    const isCode = generatedOutput.type === 'code';
    const ext = isCode ? 'txt' : 'md';
    const blob = new Blob([generatedOutput.output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${generatedOutput.topic.replace(/[^a-zA-Z0-9_-]/g, '_')}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast.success(`Downloaded .${ext}`);
  };

  const handleDeleteSaved = async (contentId) => {
    try {
      await api.delete(`/content/${contentId}`);
      setSavedLibrary((prev) => prev.filter((item) => item.id !== contentId));
      toast.success('Item deleted from library');
    } catch (e) {
      toast.error('Failed to delete item');
    }
  };

  const renderFormattedOutput = (text, type) => {
    if (!text) return null;

    if (type === 'youtube_script') {
      // Highlight [B-ROLL] and [PAUSE]
      const parts = text.split(/(\[B-ROLL:[^\]]+\]|\[PAUSE:[^\]]+\])/gi);
      return (
        <div className="whitespace-pre-wrap leading-relaxed text-sm">
          {parts.map((part, i) => {
            if (part.startsWith('[B-ROLL:')) {
              return (
                <span key={i} className="inline-block px-2 py-0.5 my-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono text-xs font-semibold">
                  {part}
                </span>
              );
            }
            if (part.startsWith('[PAUSE:')) {
              return (
                <span key={i} className="inline-block px-2 py-0.5 my-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 font-mono text-xs font-semibold">
                  {part}
                </span>
              );
            }
            return part;
          })}
        </div>
      );
    }

    return (
      <div className="markdown-body">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            code({ node, inline, className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '');
              return !inline && match ? (
                <div className="relative group/code my-2">
                  <SyntaxHighlighter
                    style={isDark ? oneDark : oneLight}
                    language={match[1]}
                    PreTag="div"
                    className="rounded-xl !bg-theme-surface !border !border-theme-border text-xs"
                    {...props}
                  >
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                </div>
              ) : (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            },
          }}
        >
          {text}
        </ReactMarkdown>
      </div>
    );
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="glass-card p-6 rounded-2xl border border-theme-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-bold text-amber-400 mb-1">
            <PenTool className="w-3.5 h-3.5" />
            <span>ContentForge Creative Studio</span>
          </div>
          <h2 className="text-2xl font-heading font-extrabold text-theme-text">Creative Content Engine</h2>
          <p className="text-xs text-theme-textSecondary mt-1">
            Engineered prompt personas for code, scripts, SEO articles, and conversion copy.
          </p>
        </div>
      </div>

      {/* Two-Panel Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT PANEL — CONTROLS (5 cols) */}
        <div className="lg:col-span-5 glass-card p-6 rounded-2xl border border-theme-border space-y-5">
          <form onSubmit={handleGenerate} className="space-y-4">
            {/* Content Type Selector */}
            <div>
              <label className="block text-xs font-heading font-bold text-theme-text uppercase tracking-wider mb-2">
                1. Content Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-theme-surface border border-theme-border text-xs font-semibold text-theme-text focus:outline-none focus:border-theme-primary transition-colors"
              >
                {contentTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic / Subject */}
            <div>
              <label className="block text-xs font-heading font-bold text-theme-text uppercase tracking-wider mb-2">
                2. Topic / Description
              </label>
              <textarea
                rows={3}
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Distributed Rate Limiter with Sliding Window Counter in Go"
                className="w-full p-3 rounded-xl bg-theme-surface border border-theme-border text-xs text-theme-text placeholder-theme-textSecondary/60 focus:outline-none focus:border-theme-primary transition-colors resize-none"
              />
            </div>

            {/* Tone Selector (5 Chips) */}
            <div>
              <label className="block text-xs font-heading font-bold text-theme-text uppercase tracking-wider mb-2">
                3. Voice Tone
              </label>
              <div className="flex flex-wrap gap-1.5">
                {toneOptions.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTone(t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                      tone === t
                        ? 'bg-theme-primary text-white shadow-sm'
                        : 'bg-theme-surface border border-theme-border text-theme-textSecondary hover:text-theme-text'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Length (3-Button Toggle) */}
            <div>
              <label className="block text-xs font-heading font-bold text-theme-text uppercase tracking-wider mb-2">
                4. Length
              </label>
              <div className="grid grid-cols-3 gap-2">
                {lengthOptions.map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLength(l)}
                    className={`py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
                      length === l
                        ? 'bg-theme-primary text-white shadow-sm'
                        : 'bg-theme-surface border border-theme-border text-theme-textSecondary hover:text-theme-text'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Audience */}
            <div>
              <label className="block text-xs font-heading font-bold text-theme-text uppercase tracking-wider mb-1">
                Target Audience (Optional)
              </label>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="e.g. Senior Backend Engineers, Tech Enthusiasts"
                className="w-full px-3 py-2 rounded-xl bg-theme-surface border border-theme-border text-xs text-theme-text placeholder-theme-textSecondary/60 focus:outline-none focus:border-theme-primary"
              />
            </div>

            {/* Generate CTA Button */}
            <button
              type="submit"
              disabled={isGenerating || !topic.trim()}
              className="w-full gradient-btn py-3 rounded-xl font-heading font-bold text-sm shadow-md flex items-center justify-center space-x-2 disabled:opacity-40 transition-all pt-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing with Gemini 1.5 Pro...</span>
                </>
              ) : (
                <>
                  <span>⚡ Generate Content</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* RIGHT PANEL — OUTPUT (7 cols) */}
        <div className="lg:col-span-7 glass-card p-6 rounded-2xl border border-theme-border flex flex-col justify-between min-h-[480px]">
          {isGenerating ? (
            <div className="my-auto text-center space-y-4 py-16">
              <Loader2 className="w-10 h-10 text-amber-400 animate-spin mx-auto" />
              <h4 className="font-heading font-bold text-base text-theme-text">Generating Expert Output...</h4>
              <p className="text-xs text-theme-textSecondary max-w-sm mx-auto">
                Applying domain persona for {selectedType.replace('_', ' ')} with tone calibration.
              </p>
            </div>
          ) : !generatedOutput ? (
            <div className="my-auto text-center space-y-3 py-16">
              <Sparkles className="w-10 h-10 text-theme-textSecondary mx-auto opacity-30" />
              <h4 className="font-heading font-bold text-base text-theme-text">Your Generated Content Will Appear Here</h4>
              <p className="text-xs text-theme-textSecondary max-w-xs mx-auto">
                Select your format on the left and click Generate to see the result.
              </p>
            </div>
          ) : (
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              <div>
                {/* Output Header */}
                <div className="flex items-center justify-between pb-3 border-b border-theme-border">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    {generatedOutput.type.replace('_', ' ')}
                  </span>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleCopy}
                      className="p-1.5 rounded-lg border border-theme-border text-theme-textSecondary hover:text-theme-text text-xs flex items-center space-x-1"
                      title="Copy"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-[#00E5A0]" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={handleGenerate}
                      className="p-1.5 rounded-lg border border-theme-border text-theme-textSecondary hover:text-theme-text text-xs flex items-center space-x-1"
                      title="Regenerate"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={handleDownload}
                      className="p-1.5 rounded-lg border border-theme-border text-theme-textSecondary hover:text-theme-text text-xs flex items-center space-x-1"
                      title="Download as text file"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Content Box */}
                <div className="mt-4 p-4 rounded-xl bg-theme-surface border border-theme-border max-h-[460px] overflow-y-auto">
                  {renderFormattedOutput(generatedOutput.output, generatedOutput.type)}
                </div>
              </div>

              {/* Metrics footer */}
              <div className="pt-3 border-t border-theme-border flex items-center justify-between text-[11px] text-theme-textSecondary">
                <span>
                  Words: <strong className="text-theme-text">{generatedOutput.metrics?.words || 0}</strong>
                </span>
                <span>
                  Est. Reading Time: <strong className="text-theme-text">{generatedOutput.metrics?.readingTimeMinutes || 1} min</strong>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SAVED CONTENT LIBRARY (Below panels) */}
      <div className="glass-card p-6 rounded-2xl border border-theme-border space-y-4">
        <h3 className="font-heading font-bold text-base text-theme-text">Saved Content Library ({savedLibrary.length})</h3>

        {savedLibrary.length === 0 ? (
          <p className="text-xs text-theme-textSecondary py-4 text-center">No saved content items yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedLibrary.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-theme-surface border border-theme-border flex flex-col justify-between space-y-3 hover:border-theme-primary/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                      {item.type}
                    </span>
                    <span className="text-[10px] text-theme-textSecondary">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h5 className="font-bold text-xs text-theme-text line-clamp-2">{item.topic}</h5>
                  <p className="text-[11px] text-theme-textSecondary line-clamp-3 mt-1">{item.output}</p>
                </div>

                <div className="pt-2 border-t border-theme-border flex items-center justify-between">
                  <button
                    onClick={() => setGeneratedOutput(item)}
                    className="text-xs text-theme-primary hover:underline font-semibold"
                  >
                    Load into Editor →
                  </button>
                  <button
                    onClick={() => handleDeleteSaved(item.id)}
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
