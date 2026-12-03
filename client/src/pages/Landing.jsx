import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, Check } from 'lucide-react';
import { LandingNavbar } from '../components/LandingNavbar.jsx';
import { useThemeStore } from '../store/useThemeStore.js';

export const Landing = () => {
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  const cardBg = isDark ? '#18182A' : '#FFFFFF';
  const cardShadow = isDark
    ? '0 1px 3px rgba(0,0,0,0.45)'
    : '0 1px 4px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)';

  return (
    <div className="min-h-screen bg-theme-bg text-theme-text overflow-x-hidden selection:bg-[#2563EB] selection:text-white">
      <LandingNavbar />

      {/* =========================================
          HERO SECTION — Shorter 3-line copy + Chat Preview
          ========================================= */}
      <section className="max-w-[1120px] mx-auto px-5 sm:px-8 pt-[128px] pb-[60px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* LEFT COLUMN */}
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

            <p className="mt-5 font-sans font-normal text-[17px] leading-[1.75] text-theme-textSecondary max-w-[480px]">
              MindChat knows your goals. PaperBrain structures any research paper. ContentForge
              writes content that actually works. Study Room turns notes into quizzes, flashcards,
              and mind maps. All four — one account.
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

          {/* RIGHT COLUMN: MindChat UI Preview */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.35, ease: 'easeOut' }}
            className="lg:col-span-5"
          >
            <div
              className="border border-theme-border rounded-[10px] p-5 lg:-rotate-[1.5deg] hover:rotate-0 transition-transform duration-300 ease-out space-y-3.5"
              style={{ backgroundColor: cardBg, boxShadow: cardShadow }}
            >
              <div className="flex justify-end">
                <div className="bg-theme-s3 text-theme-text text-[14px] px-[14px] py-[10px] rounded-[8px] max-w-[85%] leading-relaxed">
                  What should I prioritize this month as a CS student?
                </div>
              </div>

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

              <div className="pt-2 flex flex-wrap gap-2">
                {['Interview prep', 'Portfolio project', 'Resume review'].map((chip) => (
                  <span
                    key={chip}
                    className="bg-theme-s2 border border-theme-border text-[12px] font-medium text-theme-text px-3 py-1.5 rounded-full"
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
          FEATURES SECTION — Equal 2x2 Grid, Real CSS Visuals
          ========================================= */}
      <section id="features" className="max-w-[1120px] mx-auto px-5 sm:px-8 py-20">
        <div className="mb-10">
          <p className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-[#2563EB] mb-2">
            WHAT&apos;S INSIDE
          </p>
          <h2 className="font-heading font-bold text-[24px] sm:text-[32px] tracking-[-0.015em] text-theme-text">
            Four tools. Each one actually useful.
          </h2>
          <p className="mt-2.5 text-[16px] text-theme-textSecondary max-w-[540px] leading-[1.75]">
            No subscription tiers. No feature gating. All four features are yours after one account.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* CARD 1: MINDCHAT */}
          <div
            className="min-h-[280px] p-7 rounded-[12px] border border-theme-border flex flex-col justify-between transition-all duration-200 hover:-translate-y-[3px] hover:shadow-lg"
            style={{ backgroundColor: cardBg, boxShadow: cardShadow }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#2563EB';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '';
            }}
          >
            <div>
              <p className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-[#2563EB]">
                MINDCHAT
              </p>
              <h3 className="font-heading font-bold text-[20px] text-theme-text mt-2">
                Advice that remembers context
              </h3>
              <p className="mt-2 text-[14px] text-theme-textSecondary leading-[1.7]">
                Reads your profession, goals, and last 30 messages before responding. Not a generic
                chatbot.
              </p>
            </div>

            {/* CSS Mini Visual: 2 stacked bubbles */}
            <div className="my-5 space-y-1.5">
              <div className="flex justify-end">
                <div
                  className="h-[8px] w-[60%] rounded-[4px]"
                  style={{ backgroundColor: isDark ? '#1E1E30' : '#F0F0F8' }}
                />
              </div>
              <div className="flex justify-start">
                <div className="h-[8px] w-[80%] rounded-[4px] bg-[#2563EB]" />
              </div>
            </div>

            <div className="flex justify-end">
              <Link
                to="/dashboard/mindchat"
                className="text-[13px] font-semibold text-[#2563EB] hover:underline"
              >
                Open →
              </Link>
            </div>
          </div>

          {/* CARD 2: PAPERBRAIN */}
          <div
            className="min-h-[280px] p-7 rounded-[12px] border border-theme-border flex flex-col justify-between transition-all duration-200 hover:-translate-y-[3px] hover:shadow-lg"
            style={{ backgroundColor: cardBg, boxShadow: cardShadow }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#0D9488';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '';
            }}
          >
            <div>
              <p className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-[#0D9488]">
                PAPERBRAIN
              </p>
              <h3 className="font-heading font-bold text-[20px] text-theme-text mt-2">
                8 sections from one upload
              </h3>
              <p className="mt-2 text-[14px] text-theme-textSecondary leading-[1.7]">
                Drop any PDF up to 20MB. Get title, methodology, findings, limitations, and
                applications — structured.
              </p>
            </div>

            {/* CSS Mini Visual: 3 section bars */}
            <div className="my-5 space-y-[5px]">
              <div className="h-[6px] w-full rounded-[3px] bg-[#0D9488]" />
              <div
                className="h-[6px] w-[70%] rounded-[3px]"
                style={{ backgroundColor: 'rgba(13, 148, 136, 0.3)' }}
              />
              <div
                className="h-[6px] w-[50%] rounded-[3px]"
                style={{ backgroundColor: 'rgba(13, 148, 136, 0.15)' }}
              />
            </div>

            <div className="flex justify-end">
              <Link
                to="/dashboard/paperbrain"
                className="text-[13px] font-semibold text-[#2563EB] hover:underline"
              >
                Open →
              </Link>
            </div>
          </div>

          {/* CARD 3: CONTENTFORGE */}
          <div
            className="min-h-[280px] p-7 rounded-[12px] border border-theme-border flex flex-col justify-between transition-all duration-200 hover:-translate-y-[3px] hover:shadow-lg"
            style={{ backgroundColor: cardBg, boxShadow: cardShadow }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#D97706';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '';
            }}
          >
            <div>
              <p className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-[#D97706]">
                CONTENTFORGE
              </p>
              <h3 className="font-heading font-bold text-[20px] text-theme-text mt-2">
                Ten formats, real output
              </h3>
              <p className="mt-2 text-[14px] text-theme-textSecondary leading-[1.7]">
                Code that runs. Scripts with cue tags. Cold emails that convert. Pick the type, set
                the tone, generate.
              </p>
            </div>

            {/* CSS Mini Visual: 3 amber format chips */}
            <div className="my-5 flex items-center gap-2">
              {['Code', 'Script', 'Email'].map((label) => (
                <span
                  key={label}
                  className="px-[10px] py-[4px] rounded-full text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'rgba(217, 119, 6, 0.12)',
                    color: '#D97706',
                  }}
                >
                  {label}
                </span>
              ))}
            </div>

            <div className="flex justify-end">
              <Link
                to="/dashboard/contentforge"
                className="text-[13px] font-semibold text-[#2563EB] hover:underline"
              >
                Open →
              </Link>
            </div>
          </div>

          {/* CARD 4: STUDY ROOM (NO red border bug!) */}
          <div
            className="min-h-[280px] p-7 rounded-[12px] border border-theme-border flex flex-col justify-between transition-all duration-200 hover:-translate-y-[3px] hover:shadow-lg"
            style={{ backgroundColor: cardBg, boxShadow: cardShadow }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#E11D48';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '';
            }}
          >
            <div>
              <p className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-[#E11D48]">
                STUDY ROOM
              </p>
              <h3 className="font-heading font-bold text-[20px] text-theme-text mt-2">
                Turn notes into active recall
              </h3>
              <p className="mt-2 text-[14px] text-theme-textSecondary leading-[1.7]">
                One click builds 10 quiz questions, 15 two-sided flashcards, and a visual concept
                mind map.
              </p>
            </div>

            {/* CSS Mini Visual: 2 quiz options */}
            <div className="my-5 space-y-2">
              <div
                className="h-[10px] w-full rounded-[4px] border border-theme-border"
                style={{ backgroundColor: isDark ? '#1E1E30' : '#F0F0F8' }}
              />
              <div
                className="h-[10px] w-full rounded-[4px] border border-[#E11D48]"
                style={{ backgroundColor: 'rgba(225, 29, 72, 0.08)' }}
              />
            </div>

            <div className="flex justify-end">
              <Link
                to="/dashboard/studyroom"
                className="text-[13px] font-semibold text-[#2563EB] hover:underline"
              >
                Open →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          HOW IT WORKS — Numbered 28x28 Blue Circles
          ========================================= */}
      <section id="how-it-works" className="max-w-[1120px] mx-auto px-5 sm:px-8 py-20">
        <div className="mb-12">
          <p className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-[#2563EB] mb-2">
            THE PROCESS
          </p>
          <h2 className="font-heading font-bold text-[24px] sm:text-[32px] tracking-[-0.015em] text-theme-text">
            Simple to start. Saves everything automatically.
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Dashed connecting line aligned with 28px circles */}
          <div className="hidden md:block absolute top-[14px] left-[28px] right-[28%] border-t border-dashed border-theme-border pointer-events-none" />

          <div>
            <div className="flex items-start gap-4">
              <span className="relative z-10 w-7 h-7 rounded-full bg-[#2563EB] text-white font-heading font-bold text-[13px] flex items-center justify-center shrink-0">
                1
              </span>
              <h3 className="font-heading font-bold text-[20px] text-theme-text leading-7">
                Make an account
              </h3>
            </div>
            <p className="mt-2.5 pl-[44px] text-[15px] text-theme-textSecondary leading-[1.75]">
              Sign up with email. Add your profession and goals once. BrainSpark uses that
              information in every response from that point on.
            </p>
          </div>

          <div>
            <div className="flex items-start gap-4">
              <span className="relative z-10 w-7 h-7 rounded-full bg-[#2563EB] text-white font-heading font-bold text-[13px] flex items-center justify-center shrink-0">
                2
              </span>
              <h3 className="font-heading font-bold text-[20px] text-theme-text leading-7">
                Pick the tool you need
              </h3>
            </div>
            <p className="mt-2.5 pl-[44px] text-[15px] text-theme-textSecondary leading-[1.75]">
              MindChat for advice. PaperBrain for research. ContentForge for content. Study Room
              for learning. Each one is separate. All your sessions are saved.
            </p>
          </div>

          <div>
            <div className="flex items-start gap-4">
              <span className="relative z-10 w-7 h-7 rounded-full bg-[#2563EB] text-white font-heading font-bold text-[13px] flex items-center justify-center shrink-0">
                3
              </span>
              <h3 className="font-heading font-bold text-[20px] text-theme-text leading-7">
                Get answers, not filler
              </h3>
            </div>
            <p className="mt-2.5 pl-[44px] text-[15px] text-theme-textSecondary leading-[1.75]">
              PaperBrain returns eight named sections. ContentForge formats output by content type.
              The Study Room generates 10 questions, 15 flashcards, and a mind map.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================
          RESULTS SECTION — Outcome Stats (No 5-star cards)
          ========================================= */}
      <section id="results" className="max-w-[1120px] mx-auto px-5 sm:px-8 py-20">
        <div className="mb-10">
          <h2 className="font-heading font-bold text-[24px] sm:text-[32px] tracking-[-0.015em] text-theme-text">
            What people actually got
          </h2>
          <p className="mt-2 text-[16px] text-theme-textSecondary">
            Not what they expected. What happened.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Outcome 1 */}
          <div
            className="rounded-[10px] border border-theme-border p-6 flex flex-col justify-between"
            style={{ backgroundColor: cardBg, boxShadow: cardShadow }}
          >
            <div>
              <div className="font-heading font-extrabold text-[48px] leading-none text-[#0D9488]">
                58
              </div>
              <div className="text-[13px] text-theme-textSecondary mt-1.5 mb-4">
                pages analyzed
              </div>
              <div className="border-t border-theme-border pt-3">
                <p className="text-[14px] text-theme-text leading-[1.75]">
                  &ldquo;PaperBrain broke it into eight sections. I didn&apos;t have to read the
                  paper to understand it.&rdquo;
                </p>
              </div>
            </div>
            <div className="mt-3 text-[12px] text-theme-textSecondary">
              — Anjali K., B.Tech CS
            </div>
          </div>

          {/* Outcome 2 */}
          <div
            className="rounded-[10px] border border-theme-border p-6 flex flex-col justify-between"
            style={{ backgroundColor: cardBg, boxShadow: cardShadow }}
          >
            <div>
              <div className="font-heading font-extrabold text-[48px] leading-none text-[#2563EB]">
                4/12
              </div>
              <div className="text-[13px] text-theme-textSecondary mt-1.5 mb-4">
                cold emails got replies
              </div>
              <div className="border-t border-theme-border pt-3">
                <p className="text-[14px] text-theme-text leading-[1.75]">
                  &ldquo;ContentForge wrote the sequence. I specified: high-converting, 150 words,
                  casual. Four replied in 48 hours.&rdquo;
                </p>
              </div>
            </div>
            <div className="mt-3 text-[12px] text-theme-textSecondary">
              — Rohan M., Freelance Developer
            </div>
          </div>

          {/* Outcome 3 */}
          <div
            className="rounded-[10px] border border-theme-border p-6 flex flex-col justify-between"
            style={{ backgroundColor: cardBg, boxShadow: cardShadow }}
          >
            <div>
              <div className="font-heading font-extrabold text-[48px] leading-none text-[#E11D48]">
                10/10
              </div>
              <div className="text-[13px] text-theme-textSecondary mt-1.5 mb-4">
                quiz score, night before exam
              </div>
              <div className="border-t border-theme-border pt-3">
                <p className="text-[14px] text-theme-text leading-[1.75]">
                  &ldquo;Pasted two weeks of notes. Got the quiz, flashcards, and a mind map. Best
                  mark of the semester.&rdquo;
                </p>
              </div>
            </div>
            <div className="mt-3 text-[12px] text-theme-textSecondary">
              — Priya T., MBA Marketing
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          CTA SECTION — Dark Island with Inverted White Button
          ========================================= */}
      <section
        className="py-20 px-5 sm:px-8 border-y"
        style={{
          backgroundColor: isDark ? '#0A0A14' : '#0F0F1E',
          borderColor: 'rgba(255,255,255,0.06)',
        }}
      >
        <div className="max-w-[600px] mx-auto text-center">
          <h2 className="font-heading font-extrabold text-[28px] sm:text-[36px] leading-tight text-white">
            Four tools. Free account. Real answers.
          </h2>
          <p className="mt-3 text-[16px] text-white/65">
            No credit card. Sign up with email.
          </p>
          <div className="mt-7">
            <Link
              to="/auth?mode=signup"
              className="inline-block bg-white hover:bg-white/90 text-[#0F0F1E] font-heading font-semibold text-[15px] px-7 py-3 rounded-[7px] transition-transform hover:scale-[1.01]"
            >
              Create your account →
            </Link>
          </div>
          <p className="mt-5 text-[12px] text-white/45">
            ✓ Free to start &nbsp;·&nbsp; ✓ Your data is always saved &nbsp;·&nbsp; ✓ Powered by Gemini
          </p>
        </div>
      </section>

      {/* =========================================
          FOOTER — 3 Columns
          ========================================= */}
      <footer className="bg-theme-bg">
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
