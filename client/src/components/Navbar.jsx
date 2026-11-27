import React from 'react';
import {
  Sparkles,
  MessageSquare,
  FileText,
  PenTool,
  GraduationCap,
  LayoutDashboard,
  User,
  LogOut,
  Settings,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export const Navbar = ({ activeTab, setActiveTab, onOpenAuth, onOpenProfile }) => {
  const { user, isAuthenticated, logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'mindchat', label: 'MindChat', icon: MessageSquare },
    { id: 'paperbrain', label: 'PaperBrain', icon: FileText },
    { id: 'contentforge', label: 'ContentForge', icon: PenTool },
    { id: 'studyroom', label: 'AI Study Room', icon: GraduationCap },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-gray-800/80 bg-[#090d16]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Tagline */}
          <div
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-cyan-500 p-0.5 shadow-lg shadow-brand-500/20 group-hover:shadow-brand-500/40 transition-all duration-300">
              <div className="w-full h-full bg-[#090d16] rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-brand-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-white group-hover:text-brand-300 transition-colors">
                  BrainSpark<span className="text-brand-400">.AI</span>
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
                  Gemini 1.5 Pro
                </span>
              </div>
              <p className="text-[11px] text-gray-400 hidden md:block">
                Think Faster. Create Smarter. Learn Deeper.
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          {isAuthenticated && (
            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-brand-600/20 text-brand-300 border border-brand-500/30 shadow-sm shadow-brand-500/10'
                        : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-brand-400' : 'text-gray-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right Section: User Profile or Auth Trigger */}
          <div className="flex items-center space-x-3">
            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                <button
                  onClick={onOpenProfile}
                  className="flex items-center space-x-2.5 px-3 py-1.5 rounded-lg bg-gray-800/60 hover:bg-gray-800 border border-gray-700/60 transition-colors text-left"
                  title="Advisor Settings & Profile"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-brand-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="hidden lg:block text-xs">
                    <p className="font-semibold text-gray-200 leading-tight truncate max-w-[120px]">
                      {user?.name || 'User'}
                    </p>
                    <p className="text-[10px] text-gray-400 truncate max-w-[120px]">
                      {user?.profession || 'Professional'}
                    </p>
                  </div>
                  <Settings className="w-3.5 h-3.5 text-gray-400 hover:text-gray-200" />
                </button>
                <button
                  onClick={logout}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={onOpenAuth}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-md shadow-brand-500/20 hover:shadow-brand-500/30 transition-all duration-200"
                >
                  Sign In / Join
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Subnav */}
        {isAuthenticated && (
          <div className="md:hidden flex items-center space-x-1 py-2 border-t border-gray-800 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-md text-xs whitespace-nowrap ${
                    isActive
                      ? 'bg-brand-600/20 text-brand-300 font-semibold border border-brand-500/30'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
};
