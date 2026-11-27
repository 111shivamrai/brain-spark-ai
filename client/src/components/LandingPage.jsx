import React from 'react';
import {
  Sparkles,
  MessageSquare,
  FileText,
  PenTool,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  Zap,
  Cpu,
  Database,
  Layers,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';

export const LandingPage = ({ onGetStarted }) => {
  const features = [
    {
      id: 'mindchat',
      title: 'MindChat',
      subtitle: 'Personalized AI Advisor',
      tagline: 'Never generic. Tailored directly to your career, goals, and history.',
      icon: MessageSquare,
      color: 'from-blue-500 to-indigo-600',
      badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      highlights: [
        'Real-time streaming token-by-token via Socket.io',
        'Automatic sentiment & emotional tone calibration',
        'Grounded in your goals, profession, and past 30 conversations',
      ],
    },
    {
      id: 'paperbrain',
      title: 'PaperBrain',
      subtitle: 'Research Paper Deep Analyzer',
      tagline: 'Turn dense 40-page PDFs into structured 8-section executive summaries.',
      icon: FileText,
      color: 'from-purple-500 to-pink-600',
      badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      highlights: [
        '8 rigorous academic sections (Methodology, Findings, Biases, Apps)',
        'Retrieval-Augmented Generation (RAG) for follow-up questions',
        'One-click formatted PDF summary download',
      ],
    },
    {
      id: 'contentforge',
      title: 'ContentForge',
      subtitle: 'Creative Content Engine',
      tagline: 'Production-ready code, viral YouTube scripts, and SEO articles in seconds.',
      icon: PenTool,
      color: 'from-amber-500 to-orange-600',
      badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      highlights: [
        '10 specialized content types with expert dynamic personas',
        'Syntax highlighting, scene cues, and reading time metrics',
        'Direct download as Markdown or formatted text',
      ],
    },
    {
      id: 'studyroom',
      title: 'AI Study Room',
      subtitle: 'Interactive Mastery Hub',
      tagline: 'Transform any topic or notes into a 3-part interactive learning suite.',
      icon: GraduationCap,
      color: 'from-emerald-500 to-teal-600',
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      highlights: [
        '10-question adaptive multiple choice quiz with instant scoring',
        '15 animated 3D flip flashcards with mastery tracking',
        'Visual interactive Mind Map node graph',
      ],
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-brand-600/20 via-indigo-600/10 to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold mb-6 animate-pulse-slow">
          <Sparkles className="w-4 h-4 text-brand-400" />
          <span>Powered by Google Gemini 1.5 Pro & Firebase Architecture</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
          Think Faster. <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-brand-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">
            Create Smarter.
          </span>{' '}
          Learn Deeper.
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto font-normal leading-relaxed">
          The unified, production-grade intelligence platform designed for researchers, software engineers, and ambitious creators. Real answers. Zero placeholder filler.
        </p>

        {/* CTA Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onGetStarted}
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-brand-600 via-indigo-600 to-cyan-600 hover:from-brand-500 hover:to-cyan-500 shadow-xl shadow-brand-500/25 hover:shadow-brand-500/40 transition-all duration-300 flex items-center justify-center space-x-3 text-base group"
          >
            <span>Launch BrainSpark AI</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <a
            href="#features"
            className="w-full sm:w-auto px-7 py-4 rounded-xl font-semibold text-gray-300 bg-gray-900/80 hover:bg-gray-800 border border-gray-700/80 hover:border-gray-600 transition-all duration-200 flex items-center justify-center space-x-2 text-base"
          >
            <span>Explore The 4 Core Engines</span>
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>

        {/* Key Metrics / Credibility */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
          <div className="p-4 rounded-xl glass-panel">
            <p className="text-2xl font-bold text-white">Gemini 1.5 Pro</p>
            <p className="text-xs text-gray-400 mt-1">AI Reasoning Core</p>
          </div>
          <div className="p-4 rounded-xl glass-panel">
            <p className="text-2xl font-bold text-brand-400">100% Grounded</p>
            <p className="text-xs text-gray-400 mt-1">Zero Hallucinated Fillers</p>
          </div>
          <div className="p-4 rounded-xl glass-panel">
            <p className="text-2xl font-bold text-cyan-400">Real-Time</p>
            <p className="text-xs text-gray-400 mt-1">Socket.io Streaming</p>
          </div>
          <div className="p-4 rounded-xl glass-panel">
            <p className="text-2xl font-bold text-emerald-400">Zero Data Loss</p>
            <p className="text-xs text-gray-400 mt-1">Firebase Persistent Store</p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white">Engineered For Depth & Performance</h2>
          <p className="text-sm text-gray-400 mt-2 max-w-xl mx-auto">
            Each feature is powered by specialized prompts, real-time embeddings, and deterministic JSON schemas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.id}
                className="relative p-6 sm:p-8 rounded-2xl glass-panel-interactive flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-tr ${feat.color} text-white shadow-lg`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${feat.badgeColor}`}>
                      {feat.subtitle}
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold text-white tracking-tight">{feat.title}</h3>
                  <p className="text-sm text-gray-300 mt-2 leading-relaxed">{feat.tagline}</p>

                  <div className="mt-6 space-y-2.5">
                    {feat.highlights.map((h, i) => (
                      <div key={i} className="flex items-start space-x-2 text-xs text-gray-400">
                        <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-gray-800/80 flex items-center justify-between">
                  <button
                    onClick={onGetStarted}
                    className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center space-x-1.5 transition-colors"
                  >
                    <span>Launch {feat.title}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tech Architecture Stack */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-gray-800/80">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-white">Full-Stack Production Architecture</h2>
          <p className="text-xs text-gray-400 mt-1">Enterprise grade, reliable, and secure.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-5 rounded-xl bg-gray-900/60 border border-gray-800 flex flex-col items-center">
            <Cpu className="w-7 h-7 text-brand-400 mb-2" />
            <h4 className="text-sm font-semibold text-white">Google Gemini 1.5 Pro</h4>
            <p className="text-[11px] text-gray-400 mt-1">AI Reasoning Engine</p>
          </div>
          <div className="p-5 rounded-xl bg-gray-900/60 border border-gray-800 flex flex-col items-center">
            <Database className="w-7 h-7 text-amber-400 mb-2" />
            <h4 className="text-sm font-semibold text-white">Firebase Firestore</h4>
            <p className="text-[11px] text-gray-400 mt-1">Real-time Data Persistence</p>
          </div>
          <div className="p-5 rounded-xl bg-gray-900/60 border border-gray-800 flex flex-col items-center">
            <Zap className="w-7 h-7 text-cyan-400 mb-2" />
            <h4 className="text-sm font-semibold text-white">Socket.io Streaming</h4>
            <p className="text-[11px] text-gray-400 mt-1">Zero-latency Token Flow</p>
          </div>
          <div className="p-5 rounded-xl bg-gray-900/60 border border-gray-800 flex flex-col items-center">
            <ShieldCheck className="w-7 h-7 text-emerald-400 mb-2" />
            <h4 className="text-sm font-semibold text-white">JWT & Security Rules</h4>
            <p className="text-[11px] text-gray-400 mt-1">User Isolation & Auth</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-gray-800/80 text-center text-xs text-gray-500">
        <p>BrainSpark AI — Built with Google Gemini API & Firebase. All rights reserved.</p>
      </footer>
    </div>
  );
};
