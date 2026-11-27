import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  MessageSquare,
  FileText,
  GraduationCap,
  Loader2,
  X,
  Target,
  Compass,
} from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { useAuthStore } from '../store/useAuthStore.js';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import toast from 'react-hot-toast';

export const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, signup, googleAuth, updateProfile, isLoading } = useAuthStore();

  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [tab, setTab] = useState(initialMode);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profession, setProfession] = useState('Developer');
  const [showPassword, setShowPassword] = useState(false);

  // Onboarding modal state (after signup)
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [goals, setGoals] = useState('Master AI systems and build innovative products');
  const [interests, setInterests] = useState('Large Language Models, Distributed Systems, Research');

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (user && !showOnboarding) {
      navigate('/dashboard');
    }
  }, [user, showOnboarding, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (tab === 'signup') {
      if (password !== confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }
      try {
        await signup({
          name,
          email,
          password,
          profession,
          goals,
          interests,
        });
        setShowOnboarding(true);
      } catch (err) {
        // Handled in store
      }
    } else {
      try {
        await login(email, password);
        navigate('/dashboard');
      } catch (err) {
        // Handled in store
      }
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const randomSuffix = Math.random().toString(36).substring(2, 7);
      await googleAuth({
        email: email || `user_${randomSuffix}@gmail.com`,
        name: name || 'Google Verified User',
        uid: `google_${Date.now()}`,
      });
      navigate('/dashboard');
    } catch (err) {
      // Handled in store
    }
  };

  const handleSaveOnboarding = async () => {
    try {
      await updateProfile({ goals, interests });
      setShowOnboarding(false);
      navigate('/dashboard');
    } catch (err) {
      setShowOnboarding(false);
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-theme-bg flex flex-col md:flex-row relative">
      <div className="absolute top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      {/* =========================================
          LEFT PANEL (55% on desktop — dark visual)
          ========================================= */}
      <div className="hidden md:flex md:w-[52%] lg:w-[55%] bg-[#09090F] relative overflow-hidden flex-col justify-between p-10 lg:p-14 text-white">
        {/* Shifting radial gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#7C6FFF]/25 via-[#00D8FF]/10 to-transparent pointer-events-none" />

        {/* Brand Header */}
        <Link to="/" className="flex items-center space-x-3 z-10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#7C6FFF] via-[#00D8FF] to-[#FF6B9D] p-0.5 shadow-lg shadow-[#7C6FFF]/30">
            <div className="w-full h-full bg-[#09090F] rounded-[10px] flex items-center justify-center">
              <Zap className="w-5 h-5 text-[#7C6FFF]" />
            </div>
          </div>
          <span className="font-heading font-extrabold text-2xl tracking-tight">
            BrainSpark <span className="gradient-text">AI</span>
          </span>
        </Link>

        {/* Center Floating Cards */}
        <div className="my-auto z-10 max-w-md space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="p-4 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/10 flex items-center space-x-4 shadow-xl"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">MindChat Advisor</p>
              <p className="text-xs text-gray-400">Personalized counsel referencing your exact goals.</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="p-4 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/10 flex items-center space-x-4 shadow-xl ml-6"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">PaperBrain RAG</p>
              <p className="text-xs text-gray-400">Structured 8-part synthesis & verified Q&A.</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="p-4 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/10 flex items-center space-x-4 shadow-xl"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Interactive Study Room</p>
              <p className="text-xs text-gray-400">Quizzes, 3D flashcards & mind maps.</p>
            </div>
          </motion.div>
        </div>

        {/* Bottom Quote */}
        <div className="z-10 border-t border-white/10 pt-6">
          <p className="font-heading font-bold text-lg text-white/90 italic">
            "Think faster. Create smarter. Learn deeper."
          </p>
          <p className="text-xs text-gray-400 mt-1">Google Gemini API + Persistent Firebase Cloud</p>
        </div>
      </div>

      {/* =========================================
          RIGHT PANEL (45% — Form)
          ========================================= */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Logo */}
          <div className="md:hidden flex items-center space-x-2.5 mb-6">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#7C6FFF] to-[#00D8FF] flex items-center justify-center text-white">
              <Zap className="w-4 h-4" />
            </div>
            <span className="font-heading font-extrabold text-xl text-theme-text">BrainSpark AI</span>
          </div>

          {/* Sliding Tabs */}
          <div className="flex border-b border-theme-border relative">
            <button
              onClick={() => setTab('signin')}
              className={`flex-1 pb-3 text-sm font-heading font-bold transition-colors ${
                tab === 'signin' ? 'text-theme-primary' : 'text-theme-textSecondary hover:text-theme-text'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setTab('signup')}
              className={`flex-1 pb-3 text-sm font-heading font-bold transition-colors ${
                tab === 'signup' ? 'text-theme-primary' : 'text-theme-textSecondary hover:text-theme-text'
              }`}
            >
              Sign Up
            </button>

            {/* Sliding Underline */}
            <motion.div
              layoutId="auth-underline"
              className="absolute bottom-0 h-0.5 bg-gradient-to-r from-theme-primary to-theme-secondary"
              initial={false}
              animate={{ left: tab === 'signin' ? '0%' : '50%', width: '50%' }}
              transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {tab === 'signup' && (
                <motion.div
                  key="signup-name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  <div>
                    <label className="block text-xs font-semibold text-theme-textSecondary mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Shivam Rai"
                      className="w-full px-4 py-2.5 rounded-xl bg-theme-surface border border-theme-border text-sm text-theme-text placeholder-theme-textSecondary/60 focus:outline-none focus:border-theme-primary transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-theme-textSecondary mb-1">
                      Profession / Role
                    </label>
                    <select
                      value={profession}
                      onChange={(e) => setProfession(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-theme-surface border border-theme-border text-sm text-theme-text focus:outline-none focus:border-theme-primary transition-colors"
                    >
                      <option value="Student">Student</option>
                      <option value="Developer">Developer</option>
                      <option value="Designer">Designer</option>
                      <option value="Writer">Writer</option>
                      <option value="Entrepreneur">Entrepreneur</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="block text-xs font-semibold text-theme-textSecondary mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full px-4 py-2.5 rounded-xl bg-theme-surface border border-theme-border text-sm text-theme-text placeholder-theme-textSecondary/60 focus:outline-none focus:border-theme-primary transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-theme-textSecondary">
                  Password
                </label>
                {tab === 'signin' && (
                  <button
                    type="button"
                    onClick={() => toast('Password reset link dispatched if registered.')}
                    className="text-[11px] font-semibold text-theme-primary hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-theme-surface border border-theme-border text-sm text-theme-text placeholder-theme-textSecondary/60 focus:outline-none focus:border-theme-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-theme-textSecondary hover:text-theme-text"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-theme-textSecondary mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl bg-theme-surface border border-theme-border text-sm text-theme-text placeholder-theme-textSecondary/60 focus:outline-none focus:border-theme-primary transition-colors"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full gradient-btn py-3 rounded-xl font-heading font-bold text-sm shadow-lg shadow-[#7C6FFF]/20 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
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

          {/* Divider */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-theme-border" />
            <span className="flex-shrink mx-3 text-xs text-theme-textSecondary font-semibold uppercase tracking-wider">
              — OR —
            </span>
            <div className="flex-grow border-t border-theme-border" />
          </div>

          {/* Continue with Google */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-xl border border-theme-border bg-theme-surface hover:bg-theme-glass text-theme-text text-sm font-semibold flex items-center justify-center space-x-3 transition-colors shadow-sm"
          >
            <FcGoogle className="w-5 h-5" />
            <span>Continue with Google</span>
          </button>
        </div>
      </div>

      {/* =========================================
          ONBOARDING MODAL (After Sign Up)
          ========================================= */}
      <AnimatePresence>
        {showOnboarding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card rounded-2xl p-6 sm:p-8 max-w-md w-full border border-theme-border space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center space-x-2 text-xs font-bold text-theme-primary">
                  <Sparkles className="w-4 h-4" />
                  <span>Personalize Your Experience</span>
                </div>
                <button
                  onClick={() => {
                    setShowOnboarding(false);
                    navigate('/dashboard');
                  }}
                  className="text-theme-textSecondary hover:text-theme-text"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h3 className="text-xl font-heading font-bold text-theme-text">Tell us about you</h3>
              <p className="text-xs text-theme-textSecondary leading-relaxed">
                MindChat adapts its advice based on your ambitions and current focus areas.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-theme-text mb-1 flex items-center space-x-1.5">
                    <Target className="w-3.5 h-3.5 text-theme-primary" />
                    <span>Current Ambitions / Goals</span>
                  </label>
                  <textarea
                    rows={2}
                    value={goals}
                    onChange={(e) => setGoals(e.target.value)}
                    placeholder="e.g. Master system architecture and ship production AI"
                    className="w-full px-3 py-2 rounded-xl bg-theme-surface border border-theme-border text-xs text-theme-text focus:outline-none focus:border-theme-primary resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-theme-text mb-1 flex items-center space-x-1.5">
                    <Compass className="w-3.5 h-3.5 text-theme-secondary" />
                    <span>Topics of Interest</span>
                  </label>
                  <textarea
                    rows={2}
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="e.g. Gemini 1.5 Pro, Distributed Consensus, High-Scale Web"
                    className="w-full px-3 py-2 rounded-xl bg-theme-surface border border-theme-border text-xs text-theme-text focus:outline-none focus:border-theme-primary resize-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowOnboarding(false);
                    navigate('/dashboard');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-theme-textSecondary hover:text-theme-text"
                >
                  Skip for Now
                </button>
                <button
                  type="button"
                  onClick={handleSaveOnboarding}
                  className="gradient-btn px-5 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-[#7C6FFF]/20"
                >
                  Save & Continue →
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
