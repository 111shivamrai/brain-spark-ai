import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Zap, Menu, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle.jsx';

export const LandingNavbar = () => {
  const [activeHash, setActiveHash] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => setActiveHash(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navItems = [
    { href: '#features', label: 'Features' },
    { href: '#how-it-works', label: 'How It Works' },
    { href: '#results', label: 'About' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-[60px] flex items-center bg-theme-s1 border-b border-theme-border transition-colors duration-200">
      <div className="max-w-[1120px] w-full mx-auto px-5 sm:px-8 flex items-center justify-between">
        {/* Left: Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <Zap className="w-5 h-5 text-[#2563EB]" />
          <span className="font-heading font-bold text-[16px] tracking-tight text-theme-text">
            BrainSpark AI
          </span>
        </Link>

        {/* Center (Desktop): Clean Links */}
        <nav className="hidden md:flex items-center space-x-8 text-[14px] font-medium">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setActiveHash(item.href)}
              className={`transition-colors duration-150 ${
                activeHash === item.href
                  ? 'text-[#2563EB]'
                  : 'text-theme-textSecondary hover:text-theme-text'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Pill Theme Toggle + Sign in + Get started */}
        <div className="hidden md:flex items-center space-x-4">
          <ThemeToggle />
          <Link
            to="/auth?mode=signin"
            className="text-[14px] font-medium text-theme-textSecondary hover:text-theme-text transition-colors"
          >
            Sign in
          </Link>
          <Link
            to="/auth?mode=signup"
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-medium px-[18px] py-2 rounded-[7px] transition-colors"
          >
            Get started
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="md:hidden flex items-center space-x-2.5">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-theme-textSecondary hover:text-theme-text"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-[60px] left-0 right-0 bg-theme-s1 border-b border-theme-border px-5 py-4 space-y-3">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-[14px] font-medium text-theme-textSecondary hover:text-theme-text"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-3 border-t border-theme-border flex items-center justify-between">
            <Link
              to="/auth?mode=signin"
              className="text-[14px] font-medium text-theme-textSecondary hover:text-theme-text"
            >
              Sign in
            </Link>
            <Link
              to="/auth?mode=signup"
              className="bg-[#2563EB] text-white text-[14px] font-medium px-[18px] py-2 rounded-[7px]"
            >
              Get started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
