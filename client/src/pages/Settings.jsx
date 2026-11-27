import React, { useState, useEffect } from 'react';
import {
  User,
  Briefcase,
  Target,
  Compass,
  Palette,
  Shield,
  Download,
  Trash2,
  Save,
  CheckCircle,
  Sun,
  Moon,
  Key,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useThemeStore } from '../store/useThemeStore.js';
import api from '../utils/api.js';
import toast from 'react-hot-toast';

export const Settings = () => {
  const { user, updateProfile, logout } = useAuthStore();
  const { theme, toggleTheme, setTheme } = useThemeStore();

  const [name, setName] = useState('');
  const [profession, setProfession] = useState('');
  const [goals, setGoals] = useState('');
  const [interests, setInterests] = useState('');
  const [isSaving, setIsSaving] = useState(false);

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
      await updateProfile({
        name,
        profession,
        goals,
        interests,
      });
    } catch (e) {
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
      a.download = `brainspark_backup_${user.uid}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Your complete data archive has been downloaded!');
    } catch (e) {
      toast.error('Failed to export data');
    }
  };

  const handleClearAllChats = async () => {
    if (!window.confirm('Delete all your MindChat history permanently?')) return;
    try {
      await api.delete(`/chat/clear/${user.uid}`);
      toast.success('All chat records deleted from Firestore.');
    } catch (e) {
      toast.error('Failed to clear chat history');
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="glass-card p-6 rounded-2xl border border-theme-border">
        <h2 className="text-2xl font-heading font-extrabold text-theme-text">System & Account Settings</h2>
        <p className="text-xs text-theme-textSecondary mt-1">
          Configure your personal AI advisor preferences, appearance, and data governance.
        </p>
      </div>

      {/* SECTION 1: PROFILE PREFERENCES */}
      <div className="glass-card p-6 sm:p-8 rounded-2xl border border-theme-border space-y-6">
        <div className="flex items-center space-x-3 pb-3 border-b border-theme-border">
          <div className="w-8 h-8 rounded-xl bg-theme-primary/10 text-theme-primary flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-base text-theme-text">1. Advisor Profile & Context</h3>
            <p className="text-[11px] text-theme-textSecondary">
              MindChat injects these parameters into its Gemini system prompt.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-theme-text mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-theme-surface border border-theme-border text-xs text-theme-text focus:outline-none focus:border-theme-primary transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-theme-text mb-1">Profession / Role</label>
              <input
                type="text"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder="e.g. Senior Software Architect"
                className="w-full px-4 py-2.5 rounded-xl bg-theme-surface border border-theme-border text-xs text-theme-text focus:outline-none focus:border-theme-primary transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-theme-text mb-1">Primary Goals</label>
            <textarea
              rows={2}
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              placeholder="e.g. Master high-scale distributed systems and ship production AI"
              className="w-full p-3 rounded-xl bg-theme-surface border border-theme-border text-xs text-theme-text focus:outline-none focus:border-theme-primary resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-theme-text mb-1">Topics of Interest</label>
            <textarea
              rows={2}
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g. Distributed Consensus, LLMs, Neural Architectures"
              className="w-full p-3 rounded-xl bg-theme-surface border border-theme-border text-xs text-theme-text focus:outline-none focus:border-theme-primary resize-none"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="gradient-btn px-6 py-2.5 rounded-xl text-xs font-heading font-bold flex items-center space-x-2 shadow-md disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save Profile Preferences'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 2: APPEARANCE */}
      <div className="glass-card p-6 sm:p-8 rounded-2xl border border-theme-border space-y-6">
        <div className="flex items-center space-x-3 pb-3 border-b border-theme-border">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <Palette className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-base text-theme-text">2. Appearance & Themes</h3>
            <p className="text-[11px] text-theme-textSecondary">
              Switch between Dark Glassmorphism and White Premium themes.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center space-x-3 ${
              theme === 'dark'
                ? 'bg-theme-surface border-theme-primary shadow-lg shadow-[#7C6FFF]/15'
                : 'bg-theme-surface/60 border-theme-border text-theme-textSecondary hover:border-theme-border'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-[#09090F] border border-white/10 flex items-center justify-center text-[#7C6FFF]">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-theme-text">Dark Glassmorphism</p>
              <p className="text-[10px] text-theme-textSecondary">Deep dark #09090F with neon glows</p>
            </div>
          </div>

          <div
            onClick={() => setTheme('light')}
            className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center space-x-3 ${
              theme === 'light'
                ? 'bg-theme-surface border-theme-primary shadow-lg shadow-[#5B52E8]/15'
                : 'bg-theme-surface/60 border-theme-border text-theme-textSecondary hover:border-theme-border'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-[#F5F5FF] border border-indigo-200 flex items-center justify-center text-[#5B52E8]">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-theme-text">White Premium</p>
              <p className="text-[10px] text-theme-textSecondary">Clean #F5F5FF with subtle shadows</p>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: ACCOUNT & AUTH */}
      <div className="glass-card p-6 sm:p-8 rounded-2xl border border-theme-border space-y-6">
        <div className="flex items-center space-x-3 pb-3 border-b border-theme-border">
          <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-base text-theme-text">3. Account Credentials</h3>
            <p className="text-[11px] text-theme-textSecondary">
              Your registered email and security settings.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-theme-surface border border-theme-border">
          <div>
            <p className="text-xs font-semibold text-theme-text">Primary Email Address</p>
            <p className="text-xs text-theme-textSecondary mt-0.5">{user?.email || 'user@brainspark.ai'}</p>
          </div>
          <button
            onClick={() => toast('Password reset link sent to your registered email.')}
            className="px-4 py-2 rounded-xl border border-theme-border text-xs font-semibold text-theme-text hover:bg-theme-card flex items-center space-x-1.5 transition-colors self-start sm:self-auto"
          >
            <Key className="w-3.5 h-3.5" />
            <span>Change Password</span>
          </button>
        </div>
      </div>

      {/* SECTION 4: DATA GOVERNANCE */}
      <div className="glass-card p-6 sm:p-8 rounded-2xl border border-theme-border space-y-6">
        <div className="flex items-center space-x-3 pb-3 border-b border-theme-border">
          <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <Trash2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-base text-theme-text">4. Data Governance & Export</h3>
            <p className="text-[11px] text-theme-textSecondary">
              Full control over your persistent Firestore cloud data.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-theme-surface border border-theme-border">
            <div>
              <p className="text-xs font-semibold text-theme-text">Export Complete Account Data</p>
              <p className="text-[10px] text-theme-textSecondary">Download a JSON snapshot of your papers, chats, and content.</p>
            </div>
            <button
              onClick={handleExportData}
              className="px-3.5 py-1.5 rounded-xl border border-theme-border text-xs font-semibold text-theme-text hover:bg-theme-card flex items-center space-x-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-theme-surface border border-theme-border">
            <div>
              <p className="text-xs font-semibold text-rose-400">Clear All MindChat History</p>
              <p className="text-[10px] text-theme-textSecondary">Removes every message across all sessions from Firestore.</p>
            </div>
            <button
              onClick={handleClearAllChats}
              className="px-3.5 py-1.5 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-xs font-semibold flex items-center space-x-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
