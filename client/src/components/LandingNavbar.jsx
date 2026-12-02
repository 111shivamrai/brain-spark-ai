import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Zap, Menu, X, ArrowRight } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle.jsx';

export const LandingNavbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-theme-bg1 border-b border-theme-border py-3.5 shadow-sm'
          : 'bg-transparent border-b border-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between">
          {/* Left: Brand Logo */}
          <Link to="/" className="flex items-center space-x-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-theme-codeBg border border-theme-border flex items-center justify-center group-hover:border-theme-primary transition-colors">
              <Zap className="w-4 h-4 text-theme-primary" />
            </div>
            <span className="font-heading font-bold text-lg tracking-tight text-theme-text">
              BrainSpark AI
            </span>
          </Link>

          {/* Center (Desktop): 3 Text Links */}
          <nav className="hidden md:flex items-center space-x-8 text-[14px] font-medium text-theme-textSecondary">
            <a href="#features" className="link-underline hover:text-theme-text">
              Features
            </a>
            <a href="#how" className="link-underline hover:text-theme-text">
              How It Works
            </a>
            <a href="#about" className="link-underline hover:text-theme-text">
              About
            </a>
          </nav>

          {/* Right: Theme Toggle + Sign In Ghost Link + Get Started Filled Button */}
          <div className="hidden md:flex items-center space-x-5">
            <ThemeToggle />
            <Link
              to="/auth?mode=signin"
              className="text-[14px] font-medium text-theme-textSecondary hover:text-theme-text transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/auth?mode=signup"
              className="btn-primary px-5 py-2 rounded-[8px] text-[14px] font-medium inline-flex items-center space-x-1.5"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-3">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-theme-textSecondary hover:text-theme-text"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-theme-bg1 border-b border-theme-border px-5 py-4 space-y-3">
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-sm font-medium text-theme-textSecondary hover:text-theme-text"
          >
            Features
          </a>
          <a
            href="#how"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-sm font-medium text-theme-textSecondary hover:text-theme-text"
          >
            How It Works
          </a>
          <a
            href="#about"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-sm font-medium text-theme-textSecondary hover:text-theme-text"
          >
            About
          </a>
          <div className="pt-3 border-t border-theme-border flex items-center justify-between gap-3">
            <Link
              to="/auth?mode=signin"
              className="text-sm font-medium text-theme-textSecondary hover:text-theme-text"
            >
              Sign In
            </Link>
            <Link
              to="/auth?mode=signup"
              className="btn-primary px-4 py-2 rounded-[8px] text-sm font-medium inline-flex items-center space-x-1.5"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
