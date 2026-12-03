import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  X,
  FileText,
  BookOpen,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useThemeStore } from '../store/useThemeStore.js';
import { ThemeToggle } from '../components/ThemeToggle.jsx';

const CONTENT_PREFS = ['Blog Post', 'LinkedIn', 'Code', 'Email', 'Study Notes'];

export const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, signup, updateProfile, isLoading } = useAuthStore();
  const { theme } = useThemeStore();

  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [tab, setTab] = useState(initialMode);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [profession, setProfession] = useState('Developer');
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [forgotMessage, setForgotMessage] = useState('');

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [goals, setGoals] = useState('');
  const [interests, setInterests] = useState('');
  const [preferredType, setPreferredType] = useState('Blog Post');

  useEffect(() => {
    if (user && !showOnboarding) {
      navigate('/dashboard');
    }
  }, [user, showOnboarding, navigate]);

  const validate = () => {
    const nextErrors = {};
    if (tab === 'signup' && !name.trim()) {
      nextErrors.name = 'Please enter your full name.';
    }
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setForgotMessage('');
    if (!validate()) return;

    if (tab === 'signup') {
      try {
        await signup({
          name: name.trim(),
          email: email.trim(),
          password,
          profession,
          goals: goals || 'Ship reliable work faster',
          interests: interests || 'Software Engineering, Research, Writing',
        });
        setShowOnboarding(true);
      } catch (err) {
        const raw = err.message || '';
        const msg = raw.includes('409') || raw.toLowerCase().includes('already')
          ? 'That email is already registered.'
          : raw || 'Could not create account.';
        setErrors({ form: msg });
      }
    } else {
      try {
        await login(email.trim(), password);
        navigate('/dashboard');
      } catch (err) {
        setErrors({ form: err.message || 'Incorrect email or password.' });
      }
    }
  };

  const handleSaveOnboarding = async () => {
    try {
      await updateProfile({
        goals: goals.trim() || 'Build and learn faster',
        interests: interests.trim() || preferredType,
      });
    } catch {
      // Proceed even if profile update fails
    } finally {
      setShowOnboarding(false);
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-theme-bg flex flex-col md:flex-row relative">
      <div className="absolute top-5 right-5 z-40">
        <ThemeToggle />
      </div>

      {/* =========================================
          LEFT PANEL — Warmer navy #111827 with subtle radial warmth
          ========================================= */}
      <div
        className="hidden md:flex md:w-[46%] lg:w-[48%] flex-col justify-between p-8 lg:p-10 text-white relative"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 30% 20%, rgba(37,99,235,0.08) 0%, transparent 60%), #111827',
        }}
      >
        <Link to="/" className="flex items-center space-x-2.5 w-fit">
          <Zap className="w-5 h-5 text-[#2563EB]" />
          <span className="font-heading font-bold text-[16px] tracking-tight text-white">
            BrainSpark AI
          </span>
        </Link>

        {/* 3 Static Feature Statements with 32px spacing & 1px separators */}
        <div className="my-auto max-w-md">
          <div className="flex items-start space-x-4 pb-8">
            <FileText className="w-[18px] h-[18px] text-[#0D9488] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-heading font-semibold text-[15px] text-white">
                8-section research analysis
              </h2>
              <p className="mt-1 text-[13px] leading-[1.65] text-white/50">
                Upload any PDF. Get title, methodology, findings, limitations, and applications — structured, not summarized.
              </p>
            </div>
          </div>

          <div
            className="flex items-start space-x-4 py-8 border-t"
            style={{ borderColor: 'rgba(255,255,255,0.08)' }}
          >
            <Zap className="w-[18px] h-[18px] text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-heading font-semibold text-[15px] text-white">
                10 content formats, real output
              </h2>
              <p className="mt-1 text-[13px] leading-[1.65] text-white/50">
                Code that runs. Scripts that flow. Cold emails that get replies. Not filler — actual usable content.
              </p>
            </div>
          </div>

          <div
            className="flex items-start space-x-4 pt-8 border-t"
            style={{ borderColor: 'rgba(255,255,255,0.08)' }}
          >
            <BookOpen className="w-[18px] h-[18px] text-[#2563EB] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-heading font-semibold text-[15px] text-white">
                Quiz, flashcards, and mind map — one click
              </h2>
              <p className="mt-1 text-[13px] leading-[1.65] text-white/50">
                Type a topic. Get 10 quiz questions, 15 flashcards with 3D flip, and a visual mind map. No setup.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Line */}
        <p className="font-sans italic text-[13px] text-white/35">
          Your data is saved across every session. Pick up exactly where you left off.
        </p>
      </div>

      {/* =========================================
          RIGHT PANEL — Form
          ========================================= */}
      <div
        className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14"
        style={{ backgroundColor: theme === 'dark' ? '#18182A' : '#FFFFFF' }}
      >
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="w-full max-w-[400px]"
        >
          {/* Mobile Logo */}
          <Link to="/" className="md:hidden flex items-center space-x-2 mb-8">
            <Zap className="w-5 h-5 text-[#2563EB]" />
            <span className="font-heading font-bold text-[16px] text-theme-text">
              BrainSpark AI
            </span>
          </Link>

          {/* Plain Text Tabs with Sliding 2px #2563EB Underline */}
          <div className="flex border-b border-theme-border relative mb-8">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setErrors({});
              }}
              className={`flex-1 pb-3 text-[15px] transition-colors ${
                tab === 'signin'
                  ? 'font-semibold text-theme-text'
                  : 'font-medium text-theme-textSecondary hover:text-theme-text'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('signup');
                setErrors({});
              }}
              className={`flex-1 pb-3 text-[15px] transition-colors ${
                tab === 'signup'
                  ? 'font-semibold text-theme-text'
                  : 'font-medium text-theme-textSecondary hover:text-theme-text'
              }`}
            >
              Sign Up
            </button>

            <div
              className="absolute bottom-0 left-0 w-1/2 h-[2px] bg-[#2563EB] transition-transform duration-200 ease-out"
              style={{
                transform: tab === 'signin' ? 'translateX(0%)' : 'translateX(100%)',
              }}
            />
          </div>

          {errors.form && (
            <div className="mb-5 px-3.5 py-2.5 rounded-[6px] bg-[#E11D48]/10 border border-[#E11D48]/30 text-[13px] text-[#E11D48]">
              {errors.form}
            </div>
          )}

          {forgotMessage && (
            <div className="mb-5 px-3.5 py-2.5 rounded-[6px] bg-[#2563EB]/10 border border-[#2563EB]/30 text-[13px] text-[#2563EB]">
              {forgotMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {tab === 'signup' && (
              <div>
                <label className="block font-sans font-semibold text-[11px] uppercase tracking-[0.06em] text-theme-textSecondary mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors({ ...errors, name: '' });
                  }}
                  placeholder="Shivam Rai"
                  className={`input-field w-full px-[14px] py-[12px] text-[15px] ${
                    errors.name ? 'input-error' : ''
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-[12px] text-[#E11D48]">{errors.name}</p>
                )}
              </div>
            )}

            <div>
              <label className="block font-sans font-semibold text-[11px] uppercase tracking-[0.06em] text-theme-textSecondary mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                placeholder="you@domain.com"
                className={`input-field w-full px-[14px] py-[12px] text-[15px] ${
                  errors.email ? 'input-error' : ''
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-[12px] text-[#E11D48]">{errors.email}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-sans font-semibold text-[11px] uppercase tracking-[0.06em] text-theme-textSecondary">
                  Password
                </label>
                {tab === 'signin' && (
                  <button
                    type="button"
                    onClick={() =>
                      setForgotMessage('If that email is registered, we sent a password reset link.')
                    }
                    className="text-[12px] font-medium text-[#2563EB] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: '' });
                  }}
                  placeholder="At least 6 characters"
                  className={`input-field w-full pl-[14px] pr-11 py-[12px] text-[15px] ${
                    errors.password ? 'input-error' : ''
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-theme-textSecondary hover:text-theme-text"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-[12px] text-[#E11D48]">{errors.password}</p>
              )}
            </div>

            {tab === 'signup' && (
              <div>
                <label className="block font-sans font-semibold text-[11px] uppercase tracking-[0.06em] text-theme-textSecondary mb-1.5">
                  Profession
                </label>
                <select
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  className="input-field w-full px-[14px] py-[12px] text-[15px]"
                >
                  <option value="Student">Student</option>
                  <option value="Developer">Developer</option>
                  <option value="Designer">Designer</option>
                  <option value="Writer">Writer</option>
                  <option value="Entrepreneur">Entrepreneur</option>
                  <option value="Researcher">Researcher</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-[14px] rounded-[7px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-sans font-semibold text-[15px] flex items-center justify-center space-x-2 transition-colors mt-2 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>{tab === 'signin' ? 'Sign in' : 'Create account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>

      {/* =========================================
          POST-SIGNUP ONBOARDING MODAL
          ========================================= */}
      <AnimatePresence>
        {showOnboarding && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60">
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 32 }}
              transition={{ duration: 0.25 }}
              className="surface-card rounded-[12px] p-6 sm:p-8 max-w-md w-full space-y-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-heading font-semibold text-[20px] text-theme-text">
                    Set your focus once
                  </h3>
                  <p className="text-[13px] text-theme-textSecondary mt-1">
                    MindChat reads this before every response.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowOnboarding(false);
                    navigate('/dashboard');
                  }}
                  className="text-theme-textSecondary hover:text-theme-text"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-theme-textSecondary mb-1.5">
                    Goals
                  </label>
                  <textarea
                    rows={2}
                    value={goals}
                    onChange={(e) => setGoals(e.target.value)}
                    placeholder="e.g. Break into product management, finish my distributed systems project"
                    className="input-field w-full px-3.5 py-2.5 text-[14px] resize-none"
                  />
                </div>

                <div>
                  <label className="block font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-theme-textSecondary mb-1.5">
                    Interests
                  </label>
                  <textarea
                    rows={2}
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="e.g. System design, technical writing, machine learning"
                    className="input-field w-full px-3.5 py-2.5 text-[14px] resize-none"
                  />
                </div>

                <div>
                  <label className="block font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-theme-textSecondary mb-2">
                    Preferred content format
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CONTENT_PREFS.map((pref) => (
                      <button
                        key={pref}
                        type="button"
                        onClick={() => setPreferredType(pref)}
                        className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors ${
                          preferredType === pref
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-theme-s2 text-theme-textSecondary border border-theme-border hover:text-theme-text'
                        }`}
                      >
                        {pref}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setShowOnboarding(false);
                    navigate('/dashboard');
                  }}
                  className="text-[13px] font-medium text-theme-textSecondary hover:text-theme-text"
                >
                  Skip for now
                </button>
                <button
                  type="button"
                  onClick={handleSaveOnboarding}
                  className="btn-primary px-5 py-2.5 text-[13px] font-semibold inline-flex items-center space-x-1.5"
                >
                  <span>Save &amp; Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
