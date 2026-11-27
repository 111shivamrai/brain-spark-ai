import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Zap,
  LayoutDashboard,
  MessageSquare,
  FileText,
  PenTool,
  GraduationCap,
  Settings,
  LogOut,
  Bell,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { ThemeToggle } from './ThemeToggle.jsx';

export const DashboardLayout = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/dashboard/mindchat', label: 'MindChat', icon: MessageSquare },
    { to: '/dashboard/paperbrain', label: 'PaperBrain', icon: FileText },
    { to: '/dashboard/contentforge', label: 'ContentForge', icon: PenTool },
    { to: '/dashboard/studyroom', label: 'Study Room', icon: GraduationCap },
    { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="min-h-screen bg-theme-bg flex text-theme-text overflow-hidden">
      {/* =========================================
          DESKTOP SIDEBAR (240px wide or collapsed)
          ========================================= */}
      <aside
        className={`hidden md:flex flex-col justify-between border-r border-theme-border bg-theme-surface transition-all duration-300 relative z-20 ${
          collapsed ? 'w-20' : 'w-60'
        }`}
      >
        {/* Toggle Collapse Button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-theme-card border border-theme-border text-theme-textSecondary hover:text-theme-text flex items-center justify-center shadow-md z-30 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>

        {/* Top: Logo & User Identity */}
        <div>
          {/* Logo */}
          <div className="h-16 px-4 flex items-center space-x-3 border-b border-theme-border">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7C6FFF] to-[#00D8FF] p-0.5 flex-shrink-0">
              <div className="w-full h-full bg-theme-bg rounded-[10px] flex items-center justify-center">
                <Zap className="w-5 h-5 text-[#7C6FFF]" />
              </div>
            </div>
            {!collapsed && (
              <span className="font-heading font-extrabold text-lg tracking-tight truncate">
                BrainSpark <span className="gradient-text font-black">AI</span>
              </span>
            )}
          </div>

          {/* User Capsule */}
          <div className="p-3 border-b border-theme-border">
            <div className="flex items-center space-x-3 p-2 rounded-xl bg-theme-card/60">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7C6FFF] via-[#00D8FF] to-[#FF6B9D] flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm">
                {userInitial}
              </div>
              {!collapsed && (
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-theme-text truncate leading-tight">
                    {user?.name || 'Shivam Rai'}
                  </p>
                  <p className="text-[10px] text-theme-textSecondary truncate">
                    {user?.profession || 'Principal AI Architect'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Nav List */}
          <nav className="p-3 space-y-1.5">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-theme-primary text-white shadow-md shadow-[#7C6FFF]/25'
                        : 'text-theme-textSecondary hover:text-theme-text hover:bg-theme-card'
                    }`
                  }
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions: Theme Toggle & Logout */}
        <div className="p-3 border-t border-theme-border space-y-2">
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between px-2'}`}>
            {!collapsed && <span className="text-xs text-theme-textSecondary font-medium">Theme</span>}
            <ThemeToggle />
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Log out"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* =========================================
          MAIN WRAPPER & TOP BAR
          ========================================= */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 border-b border-theme-border bg-theme-surface/80 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between flex-shrink-0 z-10">
          <div>
            <h2 className="text-base sm:text-lg font-heading font-bold text-theme-text flex items-center space-x-2">
              <span>{getGreeting()}, {user?.name?.split(' ')[0] || 'Builder'}! 👋</span>
            </h2>
            <p className="text-[11px] text-theme-textSecondary hidden sm:block">
              All intelligence models & persistent memory online.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              className="p-2 rounded-xl text-theme-textSecondary hover:text-theme-text hover:bg-theme-card transition-colors relative"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-theme-primary" />
            </button>

            <div className="flex items-center space-x-2 pl-2 border-l border-theme-border">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#7C6FFF] to-[#00D8FF] flex items-center justify-center text-white text-xs font-bold">
                {userInitial}
              </div>
            </div>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
          <Outlet />
        </main>

        {/* =========================================
            MOBILE BOTTOM TAB BAR (5 icons)
            ========================================= */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 border-t border-theme-border bg-theme-surface/95 backdrop-blur-xl flex items-center justify-around px-2 z-40">
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) =>
              `p-2.5 rounded-xl flex flex-col items-center ${
                isActive ? 'text-theme-primary' : 'text-theme-textSecondary'
              }`
            }
          >
            <LayoutDashboard className="w-5 h-5" />
          </NavLink>
          <NavLink
            to="/dashboard/mindchat"
            className={({ isActive }) =>
              `p-2.5 rounded-xl flex flex-col items-center ${
                isActive ? 'text-theme-primary' : 'text-theme-textSecondary'
              }`
            }
          >
            <MessageSquare className="w-5 h-5" />
          </NavLink>
          <NavLink
            to="/dashboard/paperbrain"
            className={({ isActive }) =>
              `p-2.5 rounded-xl flex flex-col items-center ${
                isActive ? 'text-theme-primary' : 'text-theme-textSecondary'
              }`
            }
          >
            <FileText className="w-5 h-5" />
          </NavLink>
          <NavLink
            to="/dashboard/contentforge"
            className={({ isActive }) =>
              `p-2.5 rounded-xl flex flex-col items-center ${
                isActive ? 'text-theme-primary' : 'text-theme-textSecondary'
              }`
            }
          >
            <PenTool className="w-5 h-5" />
          </NavLink>
          <NavLink
            to="/dashboard/studyroom"
            className={({ isActive }) =>
              `p-2.5 rounded-xl flex flex-col items-center ${
                isActive ? 'text-theme-primary' : 'text-theme-textSecondary'
              }`
            }
          >
            <GraduationCap className="w-5 h-5" />
          </NavLink>
        </nav>
      </div>
    </div>
  );
};
