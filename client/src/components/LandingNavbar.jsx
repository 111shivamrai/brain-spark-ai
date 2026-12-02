import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Zap, Menu, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle.jsx';

export const LandingNavbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-[60px] flex items-center transition-all duration-250 ${
        isScrolled
          ? 'bg-theme-s1 border-b border-theme-border'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1120px] w-full mx-auto px-5 sm:px-8 flex items-center justify-between">
        {/* Left: Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <Zap className="w-5 h-5 text-[#2563EB]" />
          <span className="font-heading font-bold text-[16px] tracking-tight text-theme-text">
            BrainSpark AI
          </span>
        </Link>

        {/* Center (Desktop): 3 Clean Links (color change only on hover) */}
        <nav className="hidden md:flex items-center space-x-8 text-[14px] font-medium text-theme-textSecondary">
          <a href="#features" className="hover:text-theme-text transition-colors duration-150">
            Features
          </a>
          <a href="#how-it-works" className="hover:text-theme-text transition-colors duration-150">
            How It Works
          </a>
          <a href="#about" className="hover:text-theme-text transition-colors duration-150">
            About
          </a>
        </nav>

        {/* Right: Theme Toggle + Sign in + Get started */}
        <div className="hidden md:flex items-center space-x-5">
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
        <div className="md:hidden flex items-center space-x-3">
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
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-[14px] font-medium text-theme-textSecondary hover:text-theme-text"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-[14px] font-medium text-theme-textSecondary hover:text-theme-text"
          >
            How It Works
          </a>
          <a
            href="#about"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-[14px] font-medium text-theme-textSecondary hover:text-theme-text"
          >
            About
          </a>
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
