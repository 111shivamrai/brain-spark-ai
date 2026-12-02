import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap,
  ArrowRight,
  FileText,
  Pen,
  Check,
  Star,
} from 'lucide-react';
import { LandingNavbar } from '../components/LandingNavbar.jsx';

export const Landing = () => {
  return (
    <div className="min-h-screen bg-theme-bg text-theme-text overflow-x-hidden selection:bg-[#2563EB] selection:text-white">
      <LandingNavbar />

      {/* =========================================
          HERO SECTION — 55% / 45% Split
          ========================================= */}
      <section className="max-w-[1120px] mx-auto px-5 sm:px-8 pt-[140px] pb-[60px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* LEFT COLUMN (55% -> 7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="lg:col-span-7 text-left"
          >
            <p className="font-sans font-semibold text-[11px] uppercase tracking-[0.1em] text-[#2563EB] mb-4">
              FEATURED IN GOOGLE GEMINI API HACKATHON
            </p>

            <h1 className="font-heading font-extrabold text-[32px] sm:text-[44px] lg:text-[52px] leading-[1.05] tracking-[-0.025em] text-theme-text">
              <span className="block">Four AI tools.</span>
              <span className="block">Built for real work.</span>
            </h1>

            <p className="mt-5 font-sans font-normal text-[17px] leading-[1.8] text-theme-textSecondary max-w-[440px]">
              MindChat remembers your goals and past conversations. PaperBrain turns research
              papers into structured 8-part analyses. ContentForge writes code, scripts, and
              emails that actually work. The Study Room generates a full quiz, flashcard set,
              and mind map from any topic. Your data persists across every session.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/auth?mode=signup"
                className="btn-primary px-6 py-3 text-[15px] font-medium inline-flex items-center"
              >
                Start for free
              </Link>

              <a
                href="#how-it-works"
                className="group inline-flex items-center space-x-1.5 text-[15px] font-medium text-theme-text hover:text-[#2563EB] transition-colors"
              >
                <span>See how it works</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-[3px]" />
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-theme-textSecondary">
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-[#059669]" />
                Free to start
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-[#059669]" />
                Powered by Gemini
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-[#059669]" />
                Data saved to your account
              </span>
            </div>
          </motion.div>

          {/* RIGHT COLUMN (45% -> 5 cols): MindChat UI Preview */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6, duration: 0.4, ease: 'easeOut' }}
            className="lg:col-span-5"
          >
            <div className="bg-theme-s2 border border-theme-border rounded-[10px] p-5 shadow-md lg:-rotate-[1.5deg] hover:rotate-0 transition-transform duration-300 ease-out space-y-3.5">
              {/* User message right */}
              <div className="flex justify-end">
                <div className="bg-theme-s3 text-theme-text text-[14px] px-[14px] py-[10px] rounded-[8px] max-w-[85%] leading-relaxed">
                  What should I prioritize this month as a CS student?
                </div>
              </div>

              {/* AI message left */}
              <div className="flex justify-start">
                <div className="relative bg-[#2563EB] text-white text-[14px] px-[14px] py-[10px] rounded-[8px] max-w-[90%] leading-relaxed overflow-hidden">
                  <p>
                    Based on your goal to break into product management and your last session on
                    system design, here are three things worth your time this week:
                  </p>
                  <p className="mt-1.5 text-white/75">
                    1. Write one product teardown on a developer tool...
                  </p>
                  <div className="absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-[#2563EB] to-transparent" />
                </div>
              </div>

              {/* 3 suggestion chips */}
              <div className="pt-2 flex flex-wrap gap-2">
                {['Interview prep', 'Portfolio project', 'Resume review'].map((chip) => (
                  <span
                    key={chip}
                    className="bg-theme-s3 border border-theme-border text-[12px] font-medium text-theme-text px-3 py-1.5 rounded-full"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================
          FEATURES SECTION — Asymmetric 12-Col Bento Grid
          ========================================= */}
      <section id="features" className="max-w-[1120px] mx-auto px-5 sm:px-8 py-20">
        <div className="mb-12">
          <p className="font-sans font-semibold text-[11px] uppercase tracking-[0.1em] text-[#2563EB] mb-2">
            WHAT&apos;S INSIDE
          </p>
          <h2 className="font-heading font-bold text-[24px] sm:text-[32px] tracking-[-0.015em] text-theme-text">
            Four tools. Each one actually useful.
          </h2>
          <p className="mt-3 text-[17px] text-theme-textSecondary max-w-[540px] leading-[1.8]">
            No subscription tiers. No feature gating. All four features are yours after one account.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* MindChat (col 1-7, large) */}
          <div className="lg:col-span-7 bg-theme-s2 border border-theme-border rounded-[12px] p-8 flex flex-col justify-between transition-all duration-200 hover:-translate-y-[2px] hover:border-[#2563EB] hover:shadow-lg group">
            <div>
              <p className="font-sans font-semibold text-[11px] uppercase tracking-[0.1em] text-[#2563EB]">
                MINDCHAT
              </p>
              <h3 className="font-heading font-bold text-[22px] text-theme-text mt-2">
                Advice that remembers context
              </h3>
              <p className="mt-2 text-[15px] text-theme-textSecondary leading-[1.75] max-w-lg">
                MindChat reads your profession, stated goals, and last 30 messages before it writes
                a word. Ask for a study schedule, interview drill, or career check-in.
              </p>

              {/* Mini CSS message bubbles */}
              <div className="mt-6 space-y-2 max-w-sm">
                <div className="flex justify-end">
                  <div className="bg-theme-s3 border border-theme-border text-[12px] text-theme-text px-3 py-1.5 rounded-[6px]">
                    Review my system design prep plan
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-[#2563EB] text-[12px] text-white px-3 py-1.5 rounded-[6px]">
                    You finished caching yesterday. Today: sharding &amp; consistent hashing.
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Link
                to="/dashboard/mindchat"
                className="inline-flex items-center space-x-1 text-[13px] font-medium text-[#2563EB]"
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-[2px]" />
              </Link>
            </div>
          </div>

          {/* PaperBrain (col 8-12, small) */}
          <div className="lg:col-span-5 bg-theme-s2 border border-theme-border rounded-[12px] p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-[2px] hover:border-[#0D9488] hover:shadow-lg group">
            <div>
              <FileText className="w-6 h-6 text-[#0D9488]" />
              <h3 className="font-heading font-bold text-[22px] text-theme-text mt-4">
                PaperBrain
              </h3>
              <p className="mt-2 text-[15px] text-theme-textSecondary leading-[1.75]">
                Drop a PDF up to 20MB. Get eight structured sections — from plain summary to
                limitations — plus direct Q&amp;A.
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <Link
                to="/dashboard/paperbrain"
                className="inline-flex items-center space-x-1 text-[13px] font-medium text-[#2563EB]"
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-[2px]" />
              </Link>
            </div>
          </div>

          {/* ContentForge (col 1-5, small) */}
          <div className="lg:col-span-5 bg-theme-s2 border border-theme-border rounded-[12px] p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-[2px] hover:border-[#D97706] hover:shadow-lg group">
            <div>
              <Pen className="w-6 h-6 text-[#D97706]" />
              <h3 className="font-heading font-bold text-[22px] text-theme-text mt-4">
                ContentForge
              </h3>
              <p className="mt-2 text-[15px] text-theme-textSecondary leading-[1.75]">
                Ten formats, five tones, three lengths. Generate working code, YouTube scripts
                with cue tags, or outbound emails.
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <Link
                to="/dashboard/contentforge"
                className="inline-flex items-center space-x-1 text-[13px] font-medium text-[#2563EB]"
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-[2px]" />
              </Link>
            </div>
          </div>

          {/* Study Room (col 6-12, large) */}
          <div className="lg:col-span-7 bg-theme-s2 border border-theme-border rounded-[12px] p-8 flex flex-col justify-between transition-all duration-200 hover:-translate-y-[2px] hover:border-[#E11D48] hover:shadow-lg group">
            <div>
              <p className="font-sans font-semibold text-[11px] uppercase tracking-[0.1em] text-[#0D9488]">
                STUDY ROOM
              </p>
              <h3 className="font-heading font-bold text-[22px] text-theme-text mt-2">
                Turn notes into active recall
              </h3>
              <p className="mt-2 text-[15px] text-theme-textSecondary leading-[1.75] max-w-lg">
                Enter any topic or paste lecture notes. One click builds a 10-question quiz, 15
                two-sided flashcards, and an interactive concept mind map.
              </p>

              {/* Mini CSS quiz options A, B, C */}
              <div className="mt-6 space-y-1.5 max-w-sm">
                <div className="px-3 py-1.5 rounded-[6px] bg-theme-s1 border border-theme-border text-[12px] text-theme-textSecondary">
                  A. Breadth-first search uses O(1) space
                </div>
                <div className="px-3 py-1.5 rounded-[6px] bg-[#0D9488]/10 border border-[#0D9488] text-[12px] text-theme-text font-medium flex items-center justify-between">
                  <span>B. Balanced BST lookup runs in O(log n)</span>
                  <Check className="w-3.5 h-3.5 text-[#0D9488]" />
                </div>
                <div className="px-3 py-1.5 rounded-[6px] bg-theme-s1 border border-theme-border text-[12px] text-theme-textSecondary">
                  C. Quicksort is always O(n) worst-case
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Link
                to="/dashboard/studyroom"
                className="inline-flex items-center space-x-1 text-[13px] font-medium text-[#2563EB]"
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-[2px]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          HOW IT WORKS — Horizontal 3-Step with Dashed Line
          ========================================= */}
      <section id="how-it-works" className="max-w-[1120px] mx-auto px-5 sm:px-8 py-20">
        <div className="mb-12">
          <p className="font-sans font-semibold text-[11px] uppercase tracking-[0.1em] text-[#2563EB] mb-2">
            THE PROCESS
          </p>
          <h2 className="font-heading font-bold text-[24px] sm:text-[32px] tracking-[-0.015em] text-theme-text">
            Simple to start. Saves everything automatically.
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Dashed connector on desktop */}
          <div className="hidden md:block absolute top-6 left-[12%] right-[12%] border-t border-dashed border-theme-border pointer-events-none" />

          <div className="relative pt-4">
            <span className="font-mono text-[48px] leading-none opacity-[0.08] text-theme-text absolute top-0 left-0 select-none">
              01
            </span>
            <h3 className="font-heading font-semibold text-[20px] text-theme-text relative z-10 mt-4">
              Make an account
            </h3>
            <p className="mt-2.5 text-[15px] text-theme-textSecondary leading-[1.75]">
              Sign up with email. Add your profession and goals once. BrainSpark uses that
              information in every response from that point on.
            </p>
          </div>

          <div className="relative pt-4">
            <span className="font-mono text-[48px] leading-none opacity-[0.08] text-theme-text absolute top-0 left-0 select-none">
              02
            </span>
            <h3 className="font-heading font-semibold text-[20px] text-theme-text relative z-10 mt-4">
              Pick the tool you need
            </h3>
            <p className="mt-2.5 text-[15px] text-theme-textSecondary leading-[1.75]">
              MindChat for advice. PaperBrain for research. ContentForge for content. Study Room
              for learning. Each one is separate. All your sessions are saved.
            </p>
          </div>

          <div className="relative pt-4">
            <span className="font-mono text-[48px] leading-none opacity-[0.08] text-theme-text absolute top-0 left-0 select-none">
              03
            </span>
            <h3 className="font-heading font-semibold text-[20px] text-theme-text relative z-10 mt-4">
              Get answers, not filler
            </h3>
            <p className="mt-2.5 text-[15px] text-theme-textSecondary leading-[1.75]">
              PaperBrain returns eight named sections. ContentForge formats output by content type.
              The Study Room generates 10 questions, 15 flashcards, and a mind map.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================
          TESTIMONIALS — Asymmetric widths, NO left accent stripe
          ========================================= */}
      <section id="about" className="max-w-[1120px] mx-auto px-5 sm:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Card 1 (wider -> 5 cols) */}
          <div className="md:col-span-5 surface-card rounded-[12px] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                ))}
              </div>
              <p className="text-[15px] text-theme-text leading-[1.75]">
                &ldquo;I uploaded a 58-page paper on neural architectures. PaperBrain listed the
                methodology, findings, and limitations in eight separate sections. I didn&apos;t
                have to read the paper to understand it. I read the paper after because I actually
                wanted to.&rdquo;
              </p>
            </div>
            <div className="mt-6 flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-[#2563EB]/15 text-[#2563EB] font-semibold text-[12px] flex items-center justify-center">
                AK
              </div>
              <div>
                <div className="font-semibold text-[13px] text-theme-text">Anjali K.</div>
                <div className="text-[12px] text-theme-textSecondary">B.Tech, Computer Science</div>
              </div>
            </div>
          </div>

          {/* Card 2 (4 cols) */}
          <div className="md:col-span-4 surface-card rounded-[12px] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                ))}
              </div>
              <p className="text-[15px] text-theme-text leading-[1.75]">
                &ldquo;I used ContentForge for cold email sequences. Specific: high-converting
                outbound, 150 words, casual tone. Sent to twelve people. Four replied within 48
                hours. The template actually did what it claimed.&rdquo;
              </p>
            </div>
            <div className="mt-6 flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-[#0D9488]/15 text-[#0D9488] font-semibold text-[12px] flex items-center justify-center">
                RM
              </div>
              <div>
                <div className="font-semibold text-[13px] text-theme-text">Rohan M.</div>
                <div className="text-[12px] text-theme-textSecondary">
                  Freelance Full Stack Developer
                </div>
              </div>
            </div>
          </div>

          {/* Card 3 (3 cols) */}
          <div className="md:col-span-3 surface-card rounded-[12px] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                ))}
              </div>
              <p className="text-[15px] text-theme-text leading-[1.75]">
                &ldquo;Pasted two weeks of marketing notes into the Study Room the night before my
                exam. Got ten questions, fifteen flashcards, and a mind map showing how all the
                frameworks connect. Scored my highest mark of the semester.&rdquo;
              </p>
            </div>
            <div className="mt-6 flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-[#D97706]/15 text-[#D97706] font-semibold text-[12px] flex items-center justify-center">
                PT
              </div>
              <div>
                <div className="font-semibold text-[13px] text-theme-text">Priya T.</div>
                <div className="text-[12px] text-theme-textSecondary">MBA, Marketing</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          CTA SECTION — Surface-2, NO gradient
          ========================================= */}
      <section className="bg-theme-s2 border-t border-theme-border py-20 px-5 sm:px-8">
        <div className="max-w-[1120px] mx-auto">
          <h2 className="font-heading font-bold text-[24px] sm:text-[32px] tracking-[-0.015em] text-theme-text">
            Start using all four tools today.
          </h2>
          <p className="mt-2 text-[17px] text-theme-textSecondary">
            Free account. Saved data. Real answers — not demo outputs.
          </p>
          <div className="mt-6">
            <Link
              to="/auth?mode=signup"
              className="btn-primary px-7 py-3.5 text-[15px] font-medium inline-flex items-center space-x-2"
            >
              <span>Create your account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <p className="mt-3 text-[13px] text-theme-textSecondary">
            No credit card. Email sign-in.
          </p>
        </div>
      </section>

      {/* =========================================
          FOOTER — 3 Columns
          ========================================= */}
      <footer className="border-t border-theme-border bg-theme-bg">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <Zap className="w-4 h-4 text-[#2563EB]" />
                <span className="font-heading font-bold text-[16px] text-theme-text">
                  BrainSpark AI
                </span>
              </div>
              <p className="text-[14px] text-theme-textSecondary">
                Think faster. Create smarter.
              </p>
              <p className="text-[12px] text-theme-textMuted mt-3">
                © {new Date().getFullYear()} BrainSpark AI.
              </p>
            </div>

            <div>
              <h4 className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-theme-textSecondary mb-3">
                Platform
              </h4>
              <ul className="space-y-2 text-[14px] text-theme-textSecondary">
                <li>
                  <Link to="/dashboard/mindchat" className="hover:text-theme-text transition-colors">
                    MindChat
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/paperbrain" className="hover:text-theme-text transition-colors">
                    PaperBrain
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/contentforge" className="hover:text-theme-text transition-colors">
                    ContentForge
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/studyroom" className="hover:text-theme-text transition-colors">
                    Study Room
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-theme-textSecondary mb-3">
                Built with
              </h4>
              <ul className="space-y-2 text-[14px] text-theme-textSecondary">
                <li>Google Gemini API</li>
                <li>MongoDB / Firebase</li>
                <li>React 18 + Vite</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-theme-border flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-theme-textMuted">
            <span>Designed &amp; built by Shivam Rai</span>
            <span>MIT License</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
