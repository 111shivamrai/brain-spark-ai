import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useThemeStore } from '../store/useThemeStore.js';

export const ThemeToggle = ({ className = '' }) => {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className={`relative inline-flex items-center p-1.5 rounded-full border border-theme-border bg-theme-surface hover:bg-theme-glass transition-all duration-300 focus:outline-none ${className}`}
      title={isDark ? 'Switch to White Premium Theme' : 'Switch to Dark Glassmorphism Theme'}
    >
      <div className="flex items-center space-x-2 px-1">
        <Sun className={`w-3.5 h-3.5 transition-transform ${!isDark ? 'text-amber-500 scale-110' : 'text-theme-textSecondary'}`} />
        <Moon className={`w-3.5 h-3.5 transition-transform ${isDark ? 'text-brand-400 scale-110' : 'text-theme-textSecondary'}`} />
      </div>
      <span className="sr-only">Toggle theme</span>
    </button>
  );
};
