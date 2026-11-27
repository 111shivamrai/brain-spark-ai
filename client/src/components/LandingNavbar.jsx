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
          ? 'glass-card border-b border-theme-border py-3 shadow-lg'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center space-x-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7C6FFF] via-[#00D8FF] to-[#FF6B9D] p-0.5 shadow-md shadow-[#7C6FFF]/25 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-theme-bg rounded-[10px] flex items-center justify-center">
                <Zap className="w-5 h-5 text-[#7C6FFF]" />
              </div>
            </div>
            <span className="font-heading font-extrabold text-xl tracking-tight text-theme-text">
              BrainSpark <span className="gradient-text font-black">AI</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-theme-textSecondary">
            <a href="#features" className="hover:text-theme-text transition-colors">
              Features
            </a>
            <a href="#how" className="hover:text-theme-text transition-colors">
              How It Works
            </a>
            <a href="#stats" className="hover:text-theme-text transition-colors">
              Impact
            </a>
            <a href="#testimonials" className="hover:text-theme-text transition-colors">
              Testimonials
            </a>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            <ThemeToggle />
            <Link
              to="/auth?mode=signin"
              className="px-4 py-2 rounded-xl text-sm font-medium text-theme-text hover:text-theme-primary transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/auth?mode=signup"
              className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-lg shadow-[#7C6FFF]/20"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center space-x-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-theme-text focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-down Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 p-4 glass-card rounded-2xl border border-theme-border space-y-3 animate-fade-in">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm text-theme-text hover:text-theme-primary"
            >
              Features
            </a>
            <a
              href="#how"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm text-theme-text hover:text-theme-primary"
            >
              How It Works
            </a>
            <a
              href="#stats"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm text-theme-text hover:text-theme-primary"
            >
              Impact
            </a>
            <div className="pt-2 border-t border-theme-border flex flex-col space-y-2">
              <Link
                to="/auth?mode=signin"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 text-sm font-medium text-theme-text"
              >
                Sign In
              </Link>
              <Link
                to="/auth?mode=signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full gradient-btn text-center py-2.5 rounded-xl text-sm font-semibold"
              >
                Get Started Free →
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
