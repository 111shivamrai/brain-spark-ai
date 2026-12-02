import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap,
  ArrowRight,
  ArrowDown,
  FileText,
  PenTool,
  Check,
  MessageSquare,
  GraduationCap,
} from 'lucide-react';
import { LandingNavbar } from '../components/LandingNavbar.jsx';

export const Landing = () => {
  return (
    <div className="min-h-screen bg-theme-bg text-theme-text overflow-x-hidden selection:bg-theme-primary selection:text-white">
      <LandingNavbar />

      {/* =========================================
          HERO SECTION — Asymmetric 55% / 45% Split
          ========================================= */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* LEFT COLUMN (55% -> 7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 text-left"
          >
            <p className="font-sans font-medium text-[11px] uppercase tracking-[0.1em] text-theme-textSecondary mb-5">
              AI PLATFORM &nbsp;·&nbsp; POWERED BY GEMINI
            </p>

            <h1 className="font-heading font-extrabold text-[34px] sm:text-[46px] lg:text-[52px] leading-[1.08] tracking-[-0.02em] text-theme-text">
              <span className="block">Four AI tools.</span>
              <span className="block">One platform</span>
              <span className="block gradient-text">that actually</span>
              <span className="block gradient-text">works.</span>
            </h1>

            <p className="mt-6 font-sans font-normal text-[17px] leading-[1.8] text-theme-textSecondary max-w-[440px]">
              BrainSpark AI gives you a personal advisor that remembers you, a research paper
              analyzer with structured eight-section reports, a content studio for ten formats,
              and a study room that turns any topic into quizzes, flashcards, and a mind map.
              Your data persists. Your work is real.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/auth?mode=signup"
                className="btn-primary px-[28px] py-[14px] rounded-[8px] font-sans font-medium text-[15px] inline-flex items-center space-x-2"
              >
                <span>Start for free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#how"
                className="group inline-flex items-center space-x-1.5 text-[15px] font-medium text-theme-textSecondary hover:text-theme-text px-2 py-2 transition-colors"
              >
                <span className="link-underline">See how it works</span>
                <ArrowDown className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-1" />
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-theme-textSecondary">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-theme-success" />
                No credit card
              </span>
              <span className="text-theme-textMuted">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-theme-success" />
                Powered by Gemini
              </span>
              <span className="text-theme-textMuted">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-theme-success" />
                Persistent cloud storage
              </span>
            </div>
          </motion.div>

          {/* RIGHT COLUMN (45% -> 5 cols): Floating MindChat UI Preview */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.45 }}
            className="lg:col-span-5"
          >
            <div className="bg-theme-bg2 border border-theme-border rounded-[16px] p-5 shadow-premium-card transform lg:-rotate-2 hover:rotate-0 transition-transform duration-300">
              {/* Mock Window Bar */}
              <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-theme-border">
                <div className="flex items-center space-x-2">
                  <Zap className="w-4 h-4 text-theme-primary" />
                  <span className="font-heading font-semibold text-sm text-theme-text">MindChat</span>
                </div>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-theme-codeBg text-theme-primary">
                  Personalized to Alex
                </span>
              </div>

              {/* Chat Bubbles */}
              <div className="space-y-3.5">
                <div className="flex justify-end">
                  <div className="bg-theme-primary text-white text-[13px] leading-relaxed px-4 py-2.5 rounded-[14px] rounded-br-[4px] max-w-[85%]">
                    What should I focus on this week as a CS student?
                  </div>
                </div>

                <div className="flex items-start space-x-2.5">
                  <div className="w-6 h-6 rounded-full bg-theme-codeBg flex items-center justify-center shrink-0 mt-0.5">
                    <Zap className="w-3 h-3 text-theme-primary" />
                  </div>
                  <div className="relative bg-theme-bg3 border border-theme-border text-theme-text text-[13px] leading-relaxed px-4 py-3 rounded-[14px] rounded-bl-[4px]">
                    <p>
                      Based on your goal to get into product management and your last session on
                      system design, here&apos;s your focus plan for this week:
                    </p>
                    <p className="mt-2 text-theme-textSecondary">
                      1. Draft one PRD teardown on a tool you use daily...
                    </p>
                    <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-theme-bg3 to-transparent rounded-b-[14px]" />
                  </div>
                </div>
              </div>

              {/* Static Chip Row */}
              <div className="mt-4 pt-3 border-t border-theme-border flex flex-wrap gap-2">
                <span className="text-[11px] font-medium px-3 py-1 rounded-full bg-theme-bg1 border border-theme-border text-theme-textSecondary">
                  Weekly productivity plan
                </span>
                <span className="text-[11px] font-medium px-3 py-1 rounded-full bg-theme-bg1 border border-theme-border text-theme-textSecondary">
                  Mock interview prep
                </span>
                <span className="text-[11px] font-medium px-3 py-1 rounded-full bg-theme-bg1 border border-theme-border text-theme-textSecondary">
                  30-day habit track
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================
          FEATURES SECTION — Asymmetric Bento Grid
          ========================================= */}
      <section id="features" className="py-20 px-5 sm:px-8 max-w-7xl mx-auto">
        <div className="max-w-xl mb-12">
          <p className="font-sans font-medium text-[12px] uppercase tracking-[0.05em] text-theme-primary mb-2">
            THE WORKSPACE
          </p>
          <h2 className="font-heading font-bold text-[24px] sm:text-[32px] leading-tight text-theme-text">
            Four focused tools. Zero filler.
          </h2>
          <p className="mt-3 text-[15px] text-theme-textSecondary leading-[1.75]">
            Pick whichever tool fits the work in front of you. Everything saves to your account automatically.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* ROW 1, COL 1: Large Card — MindChat (60% -> 7 cols) */}
          <div className="lg:col-span-7 surface-card rounded-2xl p-9 flex flex-col justify-between group hover:border-[#7C6FFF] transition-colors">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading font-semibold text-[20px] text-theme-text">MindChat</h3>
                <span className="w-2.5 h-2.5 rounded-full bg-[#7C6FFF]" />
              </div>
              <p className="text-[15px] text-theme-textSecondary leading-[1.75] max-w-lg">
                MindChat reads your profession, goals, and past 30 conversations before it responds.
                It knows who you are. It remembers what you said last time.
              </p>

              {/* Mini Visual Illustration: 2 Message Bubbles */}
              <div className="mt-6 p-4 rounded-xl bg-theme-bg1 border border-theme-border space-y-2.5 max-w-md">
                <div className="flex justify-end">
                  <div className="bg-[#7C6FFF] text-white text-[12px] px-3 py-1.5 rounded-lg rounded-br-none">
                    Prep me for tomorrow&apos;s backend interview
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-theme-bg2 border border-theme-border text-theme-text text-[12px] px-3 py-1.5 rounded-lg rounded-bl-none">
                    Since you&apos;re targeting Node.js roles, let&apos;s drill event loop queues first.
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-7">
              <Link
                to="/dashboard/mindchat"
                className="link-underline text-[14px] font-medium text-[#7C6FFF] inline-flex items-center gap-1"
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* ROW 1, COL 2: Medium Card — PaperBrain (40% -> 5 cols) */}
          <div className="lg:col-span-5 surface-card rounded-2xl p-6 flex flex-col justify-between hover:border-[#00D8FF] transition-colors">
            <div>
              <div className="w-10 h-10 rounded-lg bg-[#00D8FF]/10 flex items-center justify-center mb-5">
                <FileText className="w-6 h-6 text-[#00D8FF]" />
              </div>
              <h3 className="font-heading font-semibold text-[20px] text-theme-text mb-2">
                PaperBrain
              </h3>
              <p className="text-[15px] text-theme-textSecondary leading-[1.75]">
                Upload a PDF up to 20MB. You get an eight-section breakdown, follow-up Q&amp;A, and a clean PDF summary.
              </p>
            </div>

            <div className="mt-6">
              <Link
                to="/dashboard/paperbrain"
                className="link-underline text-[14px] font-medium text-[#00D8FF] inline-flex items-center gap-1"
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* ROW 2, COL 1: Medium Card — ContentForge (40% -> 5 cols) */}
          <div className="lg:col-span-5 surface-card rounded-2xl p-6 flex flex-col justify-between hover:border-[#F59E0B] transition-colors">
            <div>
              <div className="w-10 h-10 rounded-lg bg-[#F59E0B]/10 flex items-center justify-center mb-5">
                <PenTool className="w-6 h-6 text-[#F59E0B]" />
              </div>
              <h3 className="font-heading font-semibold text-[20px] text-theme-text mb-2">
                ContentForge
              </h3>
              <p className="text-[15px] text-theme-textSecondary leading-[1.75]">
                Pick from 10 formats, 5 tones, and 3 lengths. Write blog posts, cold emails, scripts, or syntax-highlighted code.
              </p>
            </div>

            <div className="mt-6">
              <Link
                to="/dashboard/contentforge"
                className="link-underline text-[14px] font-medium text-[#F59E0B] inline-flex items-center gap-1"
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* ROW 2, COL 2: Large Card — Study Room (60% -> 7 cols) */}
          <div className="lg:col-span-7 surface-card rounded-2xl p-9 flex flex-col justify-between hover:border-[#00E5A0] transition-colors">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading font-semibold text-[20px] text-theme-text">
                  Study Room
                </h3>
                <span className="w-2.5 h-2.5 rounded-full bg-[#00E5A0]" />
              </div>
              <p className="text-[15px] text-theme-textSecondary leading-[1.75] max-w-lg">
                Paste your lecture notes or type any topic. In seconds you get 10 quiz questions,
                15 flip flashcards, and an interactive mind map.
              </p>

              {/* Mini Visual Illustration: 3 Quiz Option Buttons */}
              <div className="mt-6 p-4 rounded-xl bg-theme-bg1 border border-theme-border space-y-2 max-w-md">
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-theme-bg2 border border-theme-border text-[12px] text-theme-textSecondary">
                  <span>A. Depth-first traversal uses a queue</span>
                </div>
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#00E5A0]/10 border border-[#00E5A0]/50 text-[12px] text-theme-text font-medium">
                  <span>B. Balanced BST lookup runs in O(log n)</span>
                  <Check className="w-3.5 h-3.5 text-[#00E5A0]" />
                </div>
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-theme-bg2 border border-theme-border text-[12px] text-theme-textSecondary">
                  <span>C. Hash tables guarantee sorted order</span>
                </div>
              </div>
            </div>

            <div className="mt-7">
              <Link
                to="/dashboard/studyroom"
                className="link-underline text-[14px] font-medium text-[#00E5A0] inline-flex items-center gap-1"
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          HOW IT WORKS — Zigzag Layout
          ========================================= */}
      <section id="how" className="py-24 bg-theme-bg1 border-y border-theme-border">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-xl mb-16">
            <p className="font-sans font-medium text-[12px] uppercase tracking-[0.05em] text-theme-primary mb-2">
              HOW IT WORKS
            </p>
            <h2 className="font-heading font-bold text-[24px] sm:text-[32px] text-theme-text">
              Up and running in under a minute.
            </h2>
          </div>

          <div className="space-y-20">
            {/* STEP 01: Left text, Right visual */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 relative">
                <span className="font-heading font-extrabold text-[84px] leading-none text-theme-text opacity-[0.07] select-none block -mb-10">
                  01
                </span>
                <h3 className="font-heading font-bold text-[22px] text-theme-text relative z-10">
                  Create your account in 30 seconds
                </h3>
                <p className="mt-3 text-[15px] text-theme-textSecondary leading-[1.8] max-w-md">
                  Sign up with your email and password. Set your profession and goals once —
                  BrainSpark AI uses this to shape every response you get.
                </p>
              </div>
              <div className="lg:col-span-6">
                <div className="surface-card rounded-2xl p-6 max-w-md lg:ml-auto space-y-3">
                  <div className="text-xs font-medium uppercase tracking-wider text-theme-textSecondary">
                    Profile Setup
                  </div>
                  <div className="h-9 rounded-lg bg-theme-bg3 border border-theme-border px-3 flex items-center text-xs text-theme-text">
                    Shivam Rai · Product Engineer
                  </div>
                  <div className="h-9 rounded-lg bg-theme-bg3 border border-theme-border px-3 flex items-center text-xs text-theme-textSecondary">
                    Goal: Ship production AI tools faster
                  </div>
                  <div className="h-9 rounded-lg bg-theme-primary text-white text-xs font-medium flex items-center justify-center">
                    Save &amp; Continue →
                  </div>
                </div>
              </div>
            </div>

            {/* STEP 02: Right text, Left visual */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 order-2 lg:order-1">
                <div className="surface-card rounded-2xl p-5 max-w-md grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-theme-bg1 border border-theme-border">
                    <MessageSquare className="w-4 h-4 text-[#7C6FFF] mb-2" />
                    <div className="text-xs font-semibold text-theme-text">MindChat</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-theme-bg1 border border-theme-border">
                    <FileText className="w-4 h-4 text-[#00D8FF] mb-2" />
                    <div className="text-xs font-semibold text-theme-text">PaperBrain</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-theme-bg1 border border-theme-border">
                    <PenTool className="w-4 h-4 text-[#F59E0B] mb-2" />
                    <div className="text-xs font-semibold text-theme-text">ContentForge</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-theme-bg1 border border-theme-border">
                    <GraduationCap className="w-4 h-4 text-[#00E5A0] mb-2" />
                    <div className="text-xs font-semibold text-theme-text">Study Room</div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-6 order-1 lg:order-2 relative">
                <span className="font-heading font-extrabold text-[84px] leading-none text-theme-text opacity-[0.07] select-none block -mb-10">
                  02
                </span>
                <h3 className="font-heading font-bold text-[22px] text-theme-text relative z-10">
                  Choose the tool you need right now
                </h3>
                <p className="mt-3 text-[15px] text-theme-textSecondary leading-[1.8] max-w-md">
                  Four tools, each built for a different kind of work. Pick whichever one fits what
                  you&apos;re trying to do today. Your other sessions stay exactly where you left them.
                </p>
              </div>
            </div>

            {/* STEP 03: Left text, Right visual */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 relative">
                <span className="font-heading font-extrabold text-[84px] leading-none text-theme-text opacity-[0.07] select-none block -mb-10">
                  03
                </span>
                <h3 className="font-heading font-bold text-[22px] text-theme-text relative z-10">
                  Get real answers — not generic filler
                </h3>
                <p className="mt-3 text-[15px] text-theme-textSecondary leading-[1.8] max-w-md">
                  Eight sections from one paper upload. Ten formats in your chosen tone. Ten quiz
                  questions, fifteen flashcards, and a full mind map in the Study Room.
                </p>
              </div>
              <div className="lg:col-span-6">
                <div className="surface-card rounded-2xl p-5 max-w-md lg:ml-auto space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-theme-text border-b border-theme-border pb-2">
                    <span>1. Title &amp; Authors</span>
                    <span className="text-[#00D8FF]">Expanded</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-theme-textSecondary border-b border-theme-border pb-2">
                    <span>2. Plain English Summary</span>
                    <span>Ready</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-theme-textSecondary border-b border-theme-border pb-2">
                    <span>5. Key Findings with Data</span>
                    <span>4 points</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-theme-textSecondary">
                    <span>7. Real-World Applications</span>
                    <span>3 cards</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          TESTIMONIALS SECTION
          ========================================= */}
      <section id="about" className="py-24 px-5 sm:px-8 max-w-7xl mx-auto">
        <div className="max-w-xl mb-12">
          <p className="font-sans font-medium text-[12px] uppercase tracking-[0.05em] text-theme-primary mb-2">
            FROM REAL WORKFLOWS
          </p>
          <h2 className="font-heading font-bold text-[24px] sm:text-[32px] text-theme-text">
            How people actually use it.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="surface-card rounded-xl p-6 border-l-[3px] border-l-[#00D8FF] flex flex-col justify-between">
            <p className="italic text-[15px] leading-[1.75] text-theme-text">
              &ldquo;I uploaded my professor&apos;s 60-page paper on neural architecture. PaperBrain
              gave me an eight-part breakdown in under a minute. The &lsquo;Plain English Summary&rsquo;
              section alone saved me two hours of reading.&rdquo;
            </p>
            <div className="mt-6 flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-[#00D8FF]/15 text-[#00D8FF] font-semibold text-xs flex items-center justify-center">
                AS
              </div>
              <div>
                <div className="font-semibold text-[13px] text-theme-text">Anjali S.</div>
                <div className="text-[12px] text-theme-textSecondary">Final Year B.Tech</div>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="surface-card rounded-xl p-6 border-l-[3px] border-l-[#F59E0B] flex flex-col justify-between">
            <p className="italic text-[15px] leading-[1.75] text-theme-text">
              &ldquo;ContentForge wrote a cold email sequence for me. I sent it to twelve companies
              and got four replies in two days. The &lsquo;high-converting cold email&rsquo; template
              actually does what it says.&rdquo;
            </p>
            <div className="mt-6 flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-[#F59E0B]/15 text-[#F59E0B] font-semibold text-xs flex items-center justify-center">
                RM
              </div>
              <div>
                <div className="font-semibold text-[13px] text-theme-text">Rohan M.</div>
                <div className="text-[12px] text-theme-textSecondary">Freelance Developer</div>
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="surface-card rounded-xl p-6 border-l-[3px] border-l-[#00E5A0] flex flex-col justify-between">
            <p className="italic text-[15px] leading-[1.75] text-theme-text">
              &ldquo;I pasted my marketing notes into the Study Room before my exam. Got ten
              questions, fifteen flashcards, and a full mind map. Scored better than I have all
              semester.&rdquo;
            </p>
            <div className="mt-6 flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-[#00E5A0]/15 text-[#00E5A0] font-semibold text-xs flex items-center justify-center">
                PT
              </div>
              <div>
                <div className="font-semibold text-[13px] text-theme-text">Priya T.</div>
                <div className="text-[12px] text-theme-textSecondary">MBA Student</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          FOOTER — Three-Column Layout
          ========================================= */}
      <footer className="border-t border-theme-border bg-theme-bg1">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Col 1 */}
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <Zap className="w-4 h-4 text-theme-primary" />
                <span className="font-heading font-bold text-base text-theme-text">
                  BrainSpark AI
                </span>
              </div>
              <p className="text-sm text-theme-textSecondary">
                Four AI tools. One real platform.
              </p>
              <p className="text-xs text-theme-textMuted mt-3">
                © {new Date().getFullYear()} BrainSpark AI.
              </p>
            </div>

            {/* Col 2 */}
            <div>
              <h4 className="font-sans font-semibold text-xs uppercase tracking-wider text-theme-textSecondary mb-3">
                Product
              </h4>
              <ul className="space-y-2 text-sm text-theme-textSecondary">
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

            {/* Col 3 */}
            <div>
              <h4 className="font-sans font-semibold text-xs uppercase tracking-wider text-theme-textSecondary mb-3">
                Built with
              </h4>
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded-md bg-theme-bg2 border border-theme-border text-xs font-mono text-theme-textSecondary">
                  Gemini AI
                </span>
                <span className="px-2.5 py-1 rounded-md bg-theme-bg2 border border-theme-border text-xs font-mono text-theme-textSecondary">
                  MongoDB / Firebase
                </span>
                <span className="px-2.5 py-1 rounded-md bg-theme-bg2 border border-theme-border text-xs font-mono text-theme-textSecondary">
                  React
                </span>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-theme-border text-xs text-theme-textMuted">
            Designed &amp; built by Shivam Rai · MIT License
          </div>
        </div>
      </footer>
    </div>
  );
};
