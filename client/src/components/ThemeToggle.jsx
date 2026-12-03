import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useThemeStore } from '../store/useThemeStore.js';

export const ThemeToggle = ({ className = '' }) => {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className={`inline-flex items-center space-x-1.5 bg-theme-s2 border border-theme-border hover:border-[#2563EB] rounded-full px-[14px] py-[6px] text-[12px] font-medium text-theme-textSecondary hover:text-theme-text transition-colors ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="w-3.5 h-3.5" />
          <span>Light</span>
        </>
      ) : (
        <>
          <Moon className="w-3.5 h-3.5" />
          <span>Dark</span>
        </>
      )}
    </button>
  );
};
