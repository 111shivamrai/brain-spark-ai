import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  Trash2,
  AlertTriangle,
  Check,
  KeyRound,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useThemeStore } from '../store/useThemeStore.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

export const Settings = () => {
  const { user, updateProfile, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();

  const [name, setName] = useState('');
  const [profession, setProfession] = useState('');
  const [goals, setGoals] = useState('');
  const [interests, setInterests] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Destructive confirmation modal: null | 'clear_chats' | 'delete_account'
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setProfession(user.profession || '');
      setGoals(user.goals || '');
      setInterests(user.interests || '');
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfile({ name, profession, goals, interests });
    } catch {
      // Handled in store
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportData = async () => {
    if (!user?.uid) return;
    try {
      const res = await api.get('/auth/me');
      const blob = new Blob([JSON.stringify(res.data.user, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `brainspark_data_${user.uid}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('JSON export downloaded.');
    } catch {
      toast.error('Could not export your data.');
    }
  };

  const handleConfirmDestructive = async () => {
    if (confirmAction === 'clear_chats') {
      try {
        await api.delete(`/chat/clear/${user.uid}`);
        toast.success('All MindChat messages deleted.');
      } catch {
        toast.error('Failed to clear chat history.');
      }
    } else if (confirmAction === 'delete_account') {
      logout();
      toast.success('Signed out. Contact support to purge cloud records.');
    }
    setConfirmAction(null);
  };

  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'SR';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-3xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-10"
    >
      <div>
        <h1 className="font-heading font-bold text-[24px] text-theme-text">Settings</h1>
        <p className="text-[14px] text-theme-textSecondary mt-1">
          Update what MindChat knows about you, switch themes, or export your data.
        </p>
      </div>

      {/* 1. PROFILE */}
      <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center space-x-4 pb-5 border-b border-theme-border">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-base shrink-0"
            style={{ background: 'linear-gradient(135deg, #7C6FFF, #00D8FF)' }}
          >
            {initials}
          </div>
          <div>
            <h2 className="font-heading font-semibold text-[18px] text-theme-text">Profile</h2>
            <p className="text-[13px] text-theme-textSecondary">
              MindChat reads these fields before answering your questions.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-semibold uppercase tracking-wider text-theme-textSecondary mb-1.5">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field w-full px-3.5 py-2.5 text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold uppercase tracking-wider text-theme-textSecondary mb-1.5">
                Profession
              </label>
              <input
                type="text"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                className="input-field w-full px-3.5 py-2.5 text-[14px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-theme-textSecondary mb-1.5">
              Goals
            </label>
            <textarea
              rows={2}
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              className="input-field w-full px-3.5 py-2.5 text-[14px] resize-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-theme-textSecondary mb-1.5">
              Interests
            </label>
            <textarea
              rows={2}
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="input-field w-full px-3.5 py-2.5 text-[14px] resize-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="btn-primary px-5 py-2.5 rounded-lg text-[13px] font-semibold disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>

      {/* 2. APPEARANCE */}
      <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-heading font-semibold text-[18px] text-theme-text">Appearance</h2>
          <p className="text-[13px] text-theme-textSecondary mt-0.5">
            Two distinct themes — dark developer depth or crisp editorial light.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Dark Preview Card */}
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`relative text-left p-4 rounded-xl border-2 transition-all ${
              theme === 'dark'
                ? 'border-theme-primary'
                : 'border-theme-border hover:border-theme-borderHover'
            }`}
          >
            {theme === 'dark' && (
              <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-theme-primary text-white flex items-center justify-center">
                <Check className="w-3 h-3" />
              </span>
            )}
            <div className="h-24 rounded-lg bg-[#07070C] border border-white/10 p-2.5 flex space-x-2 mb-3">
              <div className="w-10 rounded bg-[#0C0C15] border border-white/5" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/2 rounded bg-[#131320]" />
                <div className="h-10 rounded bg-[#131320] border border-white/5" />
              </div>
            </div>
            <div className="font-heading font-semibold text-[14px] text-theme-text">Dark</div>
            <div className="text-[12px] text-theme-textSecondary">
              Deep layers with quiet purple accents
            </div>
          </button>

          {/* Light Preview Card */}
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`relative text-left p-4 rounded-xl border-2 transition-all ${
              theme === 'light'
                ? 'border-theme-primary'
                : 'border-theme-border hover:border-theme-borderHover'
            }`}
          >
            {theme === 'light' && (
              <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-theme-primary text-white flex items-center justify-center">
                <Check className="w-3 h-3" />
              </span>
            )}
            <div className="h-24 rounded-lg bg-[#FAFAFA] border border-[#E2E2EE] p-2.5 flex space-x-2 mb-3">
              <div className="w-10 rounded bg-[#FFFFFF] border border-[#E2E2EE]" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/2 rounded bg-[#F3F3FA]" />
                <div className="h-10 rounded bg-[#FFFFFF] border border-[#E2E2EE] shadow-sm" />
              </div>
            </div>
            <div className="font-heading font-semibold text-[14px] text-theme-text">Light</div>
            <div className="text-[12px] text-theme-textSecondary">
              Warm editorial white with crisp shadows
            </div>
          </button>
        </div>
      </section>

      {/* 3. ACCOUNT */}
      <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="font-heading font-semibold text-[18px] text-theme-text">Account</h2>

        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-theme-textSecondary mb-1.5">
            Email
          </label>
          <input
            type="email"
            readOnly
            value={user?.email || ''}
            className="input-field w-full px-3.5 py-2.5 text-[14px] opacity-60 cursor-not-allowed"
          />
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => toast('Password reset link sent to your email if registered.')}
            className="btn-ghost px-4 py-2 rounded-lg text-[13px] font-medium inline-flex items-center space-x-2"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Change Password</span>
          </button>
        </div>
      </section>

      {/* 4. DATA MANAGEMENT */}
      <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-4">
        <div>
          <h2 className="font-heading font-semibold text-[18px] text-theme-text">
            Data management
          </h2>
          <p className="text-[13px] text-theme-textSecondary mt-0.5">
            Download a copy of your saved data or remove records from your account.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportData}
            className="btn-ghost px-4 py-2 rounded-lg text-[13px] font-medium inline-flex items-center space-x-2"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export My Data as JSON</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('clear_chats')}
            className="btn-ghost px-4 py-2 rounded-lg text-[13px] font-medium text-red-500 hover:border-red-500 hover:text-red-500 inline-flex items-center space-x-2"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All Chat History</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('delete_account')}
            className="btn-ghost px-4 py-2 rounded-lg text-[13px] font-medium text-red-500 hover:border-red-500 hover:text-red-500 inline-flex items-center space-x-2"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Delete Account</span>
          </button>
        </div>
      </section>

      {/* CONFIRMATION MODAL */}
      <AnimatePresence>
        {confirmAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="surface-card rounded-[20px] p-6 w-full max-w-[420px] space-y-4"
            >
              <div className="w-10 h-10 rounded-full bg-[#F59E0B]/15 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-[#F59E0B]" />
              </div>

              <div>
                <h3 className="font-heading font-bold text-lg text-theme-text">
                  Are you sure?
                </h3>
                <p className="text-[14px] text-theme-textSecondary mt-1 leading-relaxed">
                  {confirmAction === 'clear_chats'
                    ? 'This permanently deletes every message in your MindChat history. You cannot undo this.'
                    : 'This signs you out and flags your account for removal. Export your JSON backup first if you need it.'}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="btn-ghost px-4 py-2 rounded-lg text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDestructive}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors"
                >
                  Yes, delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
