import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap,
  Sparkles,
  ArrowRight,
  Play,
  MessageSquare,
  FileText,
  PenTool,
  GraduationCap,
  Lock,
  Target,
  CheckCircle2,
  Star,
  Github,
  Twitter,
  Linkedin,
} from 'lucide-react';
import { LandingNavbar } from '../components/LandingNavbar.jsx';

export const Landing = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const floatingCardVariants = {
    initial: { y: 0 },
    animate: (i) => ({
      y: [0, -12, 0],
      transition: {
        duration: 4 + i,
        repeat: Infinity,
        ease: 'easeInOut',
      },
    }),
  };

  return (
    <div className="min-h-screen bg-theme-bg text-theme-text overflow-hidden selection:bg-theme-primary selection:text-white">
      <LandingNavbar />

      {/* =========================================
          HERO SECTION
          ========================================= */}
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Glow backdrop */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-[#7C6FFF]/20 via-[#00D8FF]/15 to-[#FF6B9D]/15 rounded-full blur-[120px] pointer-events-none -z-10" />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center max-w-4xl mx-auto"
        >
          {/* Badge */}
          <motion.div variants={itemVariants} className="inline-block mb-6">
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full glass-card border border-theme-border text-xs font-semibold text-theme-primary shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#00D8FF]" />
              <span>✨ Powered by Google Gemini API</span>
            </div>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl lg:text-7xl font-heading font-extrabold tracking-tight leading-[1.1] text-theme-text"
          >
            Your AI That{' '}
            <span className="gradient-text">
              Thinks, Creates & Learns
            </span>{' '}
            With You
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            variants={itemVariants}
            className="mt-6 text-base sm:text-xl text-theme-textSecondary max-w-2xl mx-auto leading-relaxed"
          >
            BrainSpark AI is your personal advisor, research analyst, creative content engine, and study partner — all in one powerful platform.
          </motion.p>

          {/* CTAs */}
          <motion.div
            variants={itemVariants}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/auth?mode=signup"
              className="w-full sm:w-auto gradient-btn px-8 py-4 rounded-xl font-bold text-base shadow-xl shadow-[#7C6FFF]/25 flex items-center justify-center space-x-2"
            >
              <span>🚀 Start For Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#how"
              className="w-full sm:w-auto px-7 py-4 rounded-xl font-semibold text-sm text-theme-text glass-card border border-theme-border hover:border-theme-primary transition-all flex items-center justify-center space-x-2"
            >
              <Play className="w-4 h-4 text-[#00D8FF] fill-current" />
              <span>▶ See How It Works</span>
            </a>
          </motion.div>
        </motion.div>

        {/* Floating Feature Preview Cards */}
        <div className="hidden lg:block relative mt-16 max-w-5xl mx-auto h-28 pointer-events-none">
          <motion.div
            custom={1}
            variants={floatingCardVariants}
            initial="initial"
            animate="animate"
            className="absolute left-4 -top-8 glass-card p-3.5 rounded-2xl border border-theme-border flex items-center space-x-3 shadow-xl backdrop-blur-xl"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div className="text-left text-xs">
              <p className="font-bold text-theme-text">MindChat Advisor</p>
              <p className="text-theme-textSecondary text-[11px]">Empathetic & Personalized</p>
            </div>
          </motion.div>

          <motion.div
            custom={2}
            variants={floatingCardVariants}
            initial="initial"
            animate="animate"
            className="absolute right-6 -top-4 glass-card p-3.5 rounded-2xl border border-theme-border flex items-center space-x-3 shadow-xl backdrop-blur-xl"
          >
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div className="text-left text-xs">
              <p className="font-bold text-theme-text">PaperBrain Analyzer</p>
              <p className="text-theme-textSecondary text-[11px]">8 Academic Sections</p>
            </div>
          </motion.div>

          <motion.div
            custom={3}
            variants={floatingCardVariants}
            initial="initial"
            animate="animate"
            className="absolute left-1/3 top-6 glass-card p-3.5 rounded-2xl border border-theme-border flex items-center space-x-3 shadow-xl backdrop-blur-xl"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="text-left text-xs">
              <p className="font-bold text-theme-text">AI Study Room</p>
              <p className="text-theme-textSecondary text-[11px]">Interactive Node Graph</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================
          STATS BAR
          ========================================= */}
      <section id="stats" className="py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="glass-card rounded-2xl p-6 sm:p-8 border border-theme-border shadow-xl grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-theme-border">
          <div className="pt-2 md:pt-0">
            <p className="text-3xl sm:text-4xl font-heading font-black gradient-text">4</p>
            <p className="text-xs font-semibold text-theme-textSecondary mt-1 uppercase tracking-wider">AI Engines</p>
          </div>
          <div className="pt-4 md:pt-0">
            <p className="text-3xl sm:text-4xl font-heading font-black text-[#00D8FF]">Real-Time</p>
            <p className="text-xs font-semibold text-theme-textSecondary mt-1 uppercase tracking-wider">Token Streaming</p>
          </div>
          <div className="pt-4 md:pt-0">
            <p className="text-3xl sm:text-4xl font-heading font-black text-[#00E5A0]">100%</p>
            <p className="text-xs font-semibold text-theme-textSecondary mt-1 uppercase tracking-wider">Secure Data Isolation</p>
          </div>
          <div className="pt-4 md:pt-0">
            <p className="text-3xl sm:text-4xl font-heading font-black text-theme-primary">Gemini 1.5</p>
            <p className="text-xs font-semibold text-theme-textSecondary mt-1 uppercase tracking-wider">Pro Intelligence</p>
          </div>
        </div>
      </section>

      {/* =========================================
          FEATURES SECTION (2x2 BENTO GRID)
          ========================================= */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-theme-primary">
            WHAT WE OFFER
          </span>
          <h2 className="text-3xl sm:text-5xl font-heading font-extrabold text-theme-text mt-3">
            Four AI Powers.<br />One Platform.
          </h2>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Card 1: MindChat (Larger card, 7 cols) */}
          <motion.div
            whileHover={{ y: -4 }}
            className="md:col-span-7 glass-card glass-card-hover rounded-3xl p-8 sm:p-10 flex flex-col justify-between border border-theme-border relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none -z-10 group-hover:bg-blue-500/20 transition-all" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-6">
                <MessageSquare className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Personalized AI</span>
              <h3 className="text-2xl sm:text-3xl font-heading font-bold text-theme-text mt-1 mb-3">
                MindChat
              </h3>
              <p className="text-sm sm:text-base text-theme-textSecondary leading-relaxed max-w-lg">
                Your personal AI that remembers everything and gives advice tailored to you. Analyzes tone in real-time to adjust between empathetic support and high-impact tactical advice.
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-theme-border flex items-center justify-between">
              <Link
                to="/auth?mode=signup"
                className="text-xs font-bold text-theme-primary hover:text-theme-secondary flex items-center space-x-1.5 transition-colors"
              >
                <span>Try MindChat</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <span className="text-[11px] text-theme-textSecondary">Socket.io Streamed</span>
            </div>
          </motion.div>

          {/* Card 2: PaperBrain (5 cols) */}
          <motion.div
            whileHover={{ y: -4 }}
            className="md:col-span-5 glass-card glass-card-hover rounded-3xl p-8 sm:p-10 flex flex-col justify-between border border-theme-border relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -z-10 group-hover:bg-purple-500/20 transition-all" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-6">
                <FileText className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Deep Academic RAG</span>
              <h3 className="text-2xl font-heading font-bold text-theme-text mt-1 mb-3">
                PaperBrain
              </h3>
              <p className="text-sm text-theme-textSecondary leading-relaxed">
                Upload any research paper. Get a full 8-section structured analysis in seconds with interactive Q&A grounded strictly in the paper's text.
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-theme-border flex items-center justify-between">
              <Link
                to="/auth?mode=signup"
                className="text-xs font-bold text-theme-primary hover:text-theme-secondary flex items-center space-x-1.5 transition-colors"
              >
                <span>Try PaperBrain</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <span className="text-[11px] text-theme-textSecondary">Formatted PDF Export</span>
            </div>
          </motion.div>

          {/* Card 3: ContentForge (5 cols) */}
          <motion.div
            whileHover={{ y: -4 }}
            className="md:col-span-5 glass-card glass-card-hover rounded-3xl p-8 sm:p-10 flex flex-col justify-between border border-theme-border relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-10 group-hover:bg-amber-500/20 transition-all" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-6">
                <PenTool className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Creative Studio</span>
              <h3 className="text-2xl font-heading font-bold text-theme-text mt-1 mb-3">
                ContentForge
              </h3>
              <p className="text-sm text-theme-textSecondary leading-relaxed">
                Generate production-grade code, viral YouTube scripts with scene markers, SEO blogs, and cold emails. Expert quality, zero generic filler.
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-theme-border flex items-center justify-between">
              <Link
                to="/auth?mode=signup"
                className="text-xs font-bold text-theme-primary hover:text-theme-secondary flex items-center space-x-1.5 transition-colors"
              >
                <span>Try ContentForge</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <span className="text-[11px] text-theme-textSecondary">10 Content Types</span>
            </div>
          </motion.div>

          {/* Card 4: AI Study Room (Accent colored, 7 cols) */}
          <motion.div
            whileHover={{ y: -4 }}
            className="md:col-span-7 glass-card glass-card-hover rounded-3xl p-8 sm:p-10 flex flex-col justify-between border border-theme-border relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -z-10 group-hover:bg-emerald-500/20 transition-all" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-6">
                <GraduationCap className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Interactive Mastery Hub</span>
              <h3 className="text-2xl sm:text-3xl font-heading font-bold text-theme-text mt-1 mb-3">
                AI Study Room
              </h3>
              <p className="text-sm sm:text-base text-theme-textSecondary leading-relaxed max-w-lg">
                Turn any topic into an interactive 10-question quiz, 15 animated 3D flashcards, and a visual node-graph mind map instantly. Active recall on autopilot.
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-theme-border flex items-center justify-between">
              <Link
                to="/auth?mode=signup"
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1.5 transition-colors"
              >
                <span>Try Study Room</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <span className="text-[11px] text-theme-textSecondary">React Flow Visual Graph</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================
          HOW IT WORKS SECTION
          ========================================= */}
      <section id="how" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-theme-border">
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-[#00D8FF]">
            EFFORTLESS WORKFLOW
          </span>
          <h2 className="text-3xl sm:text-4xl font-heading font-extrabold text-theme-text mt-2">
            How BrainSpark Works
          </h2>
        </div>

        {/* 3-Step Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Step 1 */}
          <div className="glass-card p-6 rounded-2xl border border-theme-border text-center relative group">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#7C6FFF] to-[#00D8FF] text-white font-heading font-black text-lg flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[#7C6FFF]/20">
              1
            </div>
            <h3 className="text-lg font-heading font-bold text-theme-text flex items-center justify-center space-x-2">
              <Lock className="w-4 h-4 text-theme-primary" />
              <span>Create Your Account</span>
            </h3>
            <p className="text-xs text-theme-textSecondary mt-2 leading-relaxed">
              Sign up in 30 seconds. Your profile, goals, and history are safely synchronized in Firebase Firestore.
            </p>
          </div>

          {/* Step 2 */}
          <div className="glass-card p-6 rounded-2xl border border-theme-border text-center relative group">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#00D8FF] to-[#00E5A0] text-white font-heading font-black text-lg flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[#00D8FF]/20">
              2
            </div>
            <h3 className="text-lg font-heading font-bold text-theme-text flex items-center justify-center space-x-2">
              <Target className="w-4 h-4 text-[#00D8FF]" />
              <span>Choose Your Feature</span>
            </h3>
            <p className="text-xs text-theme-textSecondary mt-2 leading-relaxed">
              Pick what you need right now: personalized chat, research synthesis, creative generation, or active study.
            </p>
          </div>

          {/* Step 3 */}
          <div className="glass-card p-6 rounded-2xl border border-theme-border text-center relative group">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#FF6B9D] to-[#7C6FFF] text-white font-heading font-black text-lg flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[#FF6B9D]/20">
              3
            </div>
            <h3 className="text-lg font-heading font-bold text-theme-text flex items-center justify-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#FF6B9D]" />
              <span>Get Real AI Results</span>
            </h3>
            <p className="text-xs text-theme-textSecondary mt-2 leading-relaxed">
              No fluff, no placeholder text. Rigorous, accurate, production-grade output verified by Gemini 1.5 Pro.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================
          TESTIMONIALS SECTION
          ========================================= */}
      <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-theme-border">
        <div className="text-center mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B9D]">
            REAL VOICES
          </span>
          <h2 className="text-3xl font-heading font-extrabold text-theme-text mt-2">
            Loved By Ambitious Builders
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-2xl border border-theme-border flex flex-col justify-between">
            <div className="flex items-center space-x-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs sm:text-sm text-theme-text leading-relaxed italic">
              "PaperBrain saved me hours of reading. The 8-part structured summary is incredible — it gives me the exact methodology and numbers in seconds."
            </p>
            <div className="mt-6 pt-4 border-t border-theme-border flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                SK
              </div>
              <div>
                <p className="text-xs font-bold text-theme-text">Shivam K.</p>
                <p className="text-[10px] text-theme-textSecondary">Engineering Student</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-theme-border flex flex-col justify-between">
            <div className="flex items-center space-x-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs sm:text-sm text-theme-text leading-relaxed italic">
              "ContentForge writes YouTube scripts better than I do. The B-ROLL markers and retention hooks make video production effortless."
            </p>
            <div className="mt-6 pt-4 border-t border-theme-border flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center text-xs">
                PM
              </div>
              <div>
                <p className="text-xs font-bold text-theme-text">Priya M.</p>
                <p className="text-[10px] text-theme-textSecondary">Content Creator (150K+)</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-theme-border flex flex-col justify-between">
            <div className="flex items-center space-x-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs sm:text-sm text-theme-text leading-relaxed italic">
              "MindChat gives me different advice every session based on what I've told it. It knows my startup goals and holds me accountable."
            </p>
            <div className="mt-6 pt-4 border-t border-theme-border flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                RT
              </div>
              <div>
                <p className="text-xs font-bold text-theme-text">Rajan T.</p>
                <p className="text-[10px] text-theme-textSecondary">Startup Founder</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          FINAL CTA BANNER
          ========================================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="rounded-3xl p-8 sm:p-14 bg-gradient-to-r from-[#7C6FFF] via-[#00D8FF] to-[#FF6B9D] text-white text-center shadow-2xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl sm:text-5xl font-heading font-extrabold tracking-tight">
              Ready to unlock your AI superpowers?
            </h2>
            <p className="text-sm sm:text-base text-white/90">
              Join thousands of students, creators, and professionals using BrainSpark AI.
            </p>
            <div className="pt-4">
              <Link
                to="/auth?mode=signup"
                className="inline-flex items-center space-x-2 px-8 py-4 rounded-xl bg-white text-[#09090F] font-bold text-base hover:bg-white/90 shadow-xl transition-all"
              >
                <span>Start For Free — No Credit Card</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          FOOTER
          ========================================= */}
      <footer className="border-t border-theme-border py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-xs text-theme-textSecondary">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="flex items-center space-x-2">
              <Zap className="w-5 h-5 text-theme-primary" />
              <span className="font-heading font-bold text-base text-theme-text">BrainSpark AI</span>
            </div>
            <p className="text-theme-textSecondary leading-relaxed text-xs">
              Think Faster. Create Smarter. Learn Deeper.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-theme-text uppercase tracking-wider mb-3">Product</h4>
            <ul className="space-y-2">
              <li><a href="#features" className="hover:text-theme-text">MindChat</a></li>
              <li><a href="#features" className="hover:text-theme-text">PaperBrain</a></li>
              <li><a href="#features" className="hover:text-theme-text">ContentForge</a></li>
              <li><a href="#features" className="hover:text-theme-text">AI Study Room</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-theme-text uppercase tracking-wider mb-3">Company</h4>
            <ul className="space-y-2">
              <li><a href="#how" className="hover:text-theme-text">How It Works</a></li>
              <li><a href="#stats" className="hover:text-theme-text">Impact & Benchmarks</a></li>
              <li><a href="#testimonials" className="hover:text-theme-text">Testimonials</a></li>
              <li><span className="text-theme-textSecondary">Privacy & Security</span></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-theme-text uppercase tracking-wider mb-3">Connect</h4>
            <div className="flex items-center space-x-3 text-theme-textSecondary">
              <a href="https://github.com/111shivamrai/brain-spark-ai" target="_blank" rel="noreferrer" className="hover:text-theme-text">
                <Github className="w-5 h-5" />
              </a>
              <a href="#social" className="hover:text-theme-text">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#social" className="hover:text-theme-text">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-theme-border flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <p>© {new Date().getFullYear()} BrainSpark AI. All rights reserved.</p>
          <span className="px-3 py-1 rounded-full glass-card border border-theme-border text-theme-primary">
            ✨ Powered by Google Gemini API
          </span>
        </div>
      </footer>
    </div>
  );
};
