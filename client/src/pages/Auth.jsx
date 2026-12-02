import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Eye, EyeOff, ArrowRight, Loader2, X } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { ThemeToggle } from '../components/ThemeToggle.jsx';

const CONTENT_PREFS = ['Blog Post', 'LinkedIn', 'Code', 'Email', 'Study Notes'];

export const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, signup, updateProfile, isLoading } = useAuthStore();

  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [tab, setTab] = useState(initialMode);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [profession, setProfession] = useState('Developer');
  const [showPassword, setShowPassword] = useState(false);

  // Inline field errors (no toast for field errors)
  const [errors, setErrors] = useState({});
  const [forgotMessage, setForgotMessage] = useState('');

  // Post-signup onboarding modal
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
      nextErrors.name = 'Enter your name so MindChat knows who you are.';
    }
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      nextErrors.email = 'Enter a valid email address.';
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
          interests: interests || 'AI, Software Engineering, Research',
        });
        setShowOnboarding(true);
      } catch (err) {
        setErrors({ form: err.message || 'Could not create account.' });
      }
    } else {
      try {
        await login(email.trim(), password);
        navigate('/dashboard');
      } catch (err) {
        setErrors({ form: err.message || 'Wrong email or password.' });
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
          LEFT PANEL (Always dark visual accent)
          ========================================= */}
      <div
        className="hidden md:flex md:w-[48%] lg:w-[52%] relative overflow-hidden flex-col justify-between p-10 lg:p-14 text-white"
        style={{
          background: 'linear-gradient(160deg, #0F0820 0%, #1A0F3C 40%, #0A1628 100%)',
        }}
      >
        <Link to="/" className="flex items-center space-x-2.5 z-10 w-fit">
          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center">
            <Zap className="w-4 h-4 text-[#7C6FFF]" />
          </div>
          <span className="font-heading font-bold text-lg tracking-tight text-white">
            BrainSpark AI
          </span>
        </Link>

        {/* 3 Floating Stat Cards */}
        <div className="my-auto z-10 max-w-sm space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="animate-drift-1 px-5 py-4 rounded-xl border border-white/15 backdrop-blur-md"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
          >
            <p className="text-[14px] font-medium text-white/95">
              📄 2 papers analyzed today
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="animate-drift-2 ml-6 px-5 py-4 rounded-xl border border-white/15 backdrop-blur-md"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
          >
            <p className="text-[14px] font-medium text-white/95">
              ✍️ 847 content pieces generated
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="animate-drift-3 px-5 py-4 rounded-xl border border-white/15 backdrop-blur-md"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
          >
            <p className="text-[14px] font-medium text-white/95">
              🧠 1,204 study sessions started
            </p>
          </motion.div>
        </div>

        {/* Bottom Quote */}
        <div className="z-10 border-t border-white/10 pt-6">
          <p className="font-sans italic text-xl text-white/90 leading-snug">
            &ldquo;The best tool is one that knows you.&rdquo;
          </p>
        </div>
      </div>

      {/* =========================================
          RIGHT PANEL (Matches active theme)
          ========================================= */}
      <div className="flex-1 bg-theme-bg1 flex items-center justify-center p-6 sm:p-10 lg:p-14 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md bg-theme-bg2 border border-theme-border rounded-2xl p-7 sm:p-9 shadow-premium-card"
        >
          {/* Mobile Logo */}
          <Link to="/" className="md:hidden flex items-center space-x-2 mb-6">
            <Zap className="w-5 h-5 text-theme-primary" />
            <span className="font-heading font-bold text-lg text-theme-text">BrainSpark AI</span>
          </Link>

          {/* Text Tabs with Animated Underline */}
          <div className="flex border-b border-theme-border relative mb-7">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setErrors({});
              }}
              className={`flex-1 pb-3 text-[15px] font-heading font-semibold transition-colors ${
                tab === 'signin'
                  ? 'text-theme-primary'
                  : 'text-theme-textSecondary hover:text-theme-text'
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
              className={`flex-1 pb-3 text-[15px] font-heading font-semibold transition-colors ${
                tab === 'signup'
                  ? 'text-theme-primary'
                  : 'text-theme-textSecondary hover:text-theme-text'
              }`}
            >
              Sign Up
            </button>

            <motion.div
              className="absolute bottom-0 h-[2px] bg-theme-primary"
              initial={false}
              animate={{ left: tab === 'signin' ? '0%' : '50%', width: '50%' }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
            />
          </div>

          {errors.form && (
            <div className="mb-5 px-3.5 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-500 font-medium">
              {errors.form}
            </div>
          )}

          {forgotMessage && (
            <div className="mb-5 px-3.5 py-2.5 rounded-lg bg-theme-codeBg border border-theme-primary/30 text-xs text-theme-primary font-medium">
              {forgotMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {tab === 'signup' && (
              <div>
                <label className="block font-sans font-semibold text-[12px] uppercase tracking-[0.04em] text-theme-textSecondary mb-1.5">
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
                  className={`input-field w-full px-4 py-3.5 text-[14px] ${
                    errors.name ? 'input-error' : ''
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-500">{errors.name}</p>
                )}
              </div>
            )}

            <div>
              <label className="block font-sans font-semibold text-[12px] uppercase tracking-[0.04em] text-theme-textSecondary mb-1.5">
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
                className={`input-field w-full px-4 py-3.5 text-[14px] ${
                  errors.email ? 'input-error' : ''
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-500">{errors.email}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-sans font-semibold text-[12px] uppercase tracking-[0.04em] text-theme-textSecondary">
                  Password
                </label>
                {tab === 'signin' && (
                  <button
                    type="button"
                    onClick={() =>
                      setForgotMessage('If an account exists for that email, a reset link is on the way.')
                    }
                    className="text-xs font-medium text-theme-primary hover:underline"
                  >
                    Forgot Password?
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
                  className={`input-field w-full pl-4 pr-11 py-3.5 text-[14px] ${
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
                <p className="mt-1 text-xs text-red-500">{errors.password}</p>
              )}
            </div>

            {tab === 'signup' && (
              <div>
                <label className="block font-sans font-semibold text-[12px] uppercase tracking-[0.04em] text-theme-textSecondary mb-1.5">
                  Profession
                </label>
                <select
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  className="input-field w-full px-4 py-3.5 text-[14px]"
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
              className="btn-primary w-full py-3.5 rounded-[10px] font-sans font-semibold text-[14px] flex items-center justify-center space-x-2 mt-2 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>{tab === 'signin' ? 'Sign In' : 'Create Account'}</span>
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
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ duration: 0.25 }}
              className="surface-card rounded-2xl p-6 sm:p-8 max-w-md w-full space-y-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-heading font-bold text-xl text-theme-text">
                    Set your focus once
                  </h3>
                  <p className="text-xs text-theme-textSecondary mt-1">
                    MindChat uses this to keep its answers relevant to your work.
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
                  <label className="block font-sans font-semibold text-[11px] uppercase tracking-wider text-theme-textSecondary mb-1.5">
                    Goals
                  </label>
                  <textarea
                    rows={2}
                    value={goals}
                    onChange={(e) => setGoals(e.target.value)}
                    placeholder="e.g. Land a product role, finish my thesis on transformers"
                    className="input-field w-full px-3.5 py-2.5 text-sm resize-none"
                  />
                </div>

                <div>
                  <label className="block font-sans font-semibold text-[11px] uppercase tracking-wider text-theme-textSecondary mb-1.5">
                    Interests
                  </label>
                  <textarea
                    rows={2}
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="e.g. System design, distributed databases, technical writing"
                    className="input-field w-full px-3.5 py-2.5 text-sm resize-none"
                  />
                </div>

                <div>
                  <label className="block font-sans font-semibold text-[11px] uppercase tracking-wider text-theme-textSecondary mb-2">
                    Preferred content type
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CONTENT_PREFS.map((pref) => (
                      <button
                        key={pref}
                        type="button"
                        onClick={() => setPreferredType(pref)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                          preferredType === pref
                            ? 'bg-theme-primary text-white'
                            : 'bg-theme-codeBg text-theme-textSecondary border border-theme-border hover:text-theme-text'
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
                  className="text-xs font-medium text-theme-textSecondary hover:text-theme-text"
                >
                  Skip for now
                </button>
                <button
                  type="button"
                  onClick={handleSaveOnboarding}
                  className="btn-primary px-5 py-2.5 rounded-[8px] text-xs font-semibold inline-flex items-center space-x-1.5"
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
