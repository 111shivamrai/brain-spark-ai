import React from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  Zap,
  LayoutDashboard,
  MessageSquare,
  FileText,
  PenTool,
  GraduationCap,
  Settings,
  LogOut,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useThemeStore } from '../store/useThemeStore.js';

export const DashboardLayout = () => {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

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

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'SR';

  return (
    <div className="min-h-screen bg-theme-bg flex text-theme-text">
      {/* =========================================
          SIDEBAR (240px desktop, 56px tablet, hidden mobile)
          Dark: #0C0C15 | Light: #FFFFFF with subtle shadow
          ========================================= */}
      <aside
        className="hidden md:flex flex-col justify-between md:w-14 lg:w-60 shrink-0 border-r border-theme-border bg-theme-bg1 light:bg-theme-bg2 transition-all duration-150"
        style={{
          backgroundColor: theme === 'dark' ? '#0C0C15' : '#FFFFFF',
          boxShadow: theme === 'light' ? '2px 0 8px rgba(0, 0, 0, 0.04)' : 'none',
        }}
      >
        <div>
          {/* Brand Header */}
          <Link
            to="/"
            className="h-16 px-4 flex items-center justify-center lg:justify-start space-x-2.5 border-b border-theme-border"
          >
            <Zap className="w-5 h-5 text-theme-primary shrink-0" />
            <span className="hidden lg:inline font-heading font-bold text-base tracking-tight text-theme-text">
              BrainSpark AI
            </span>
          </Link>

          {/* User Profile Block */}
          <div className="p-3 lg:p-4 border-b border-theme-border">
            <div className="flex items-center justify-center lg:justify-start space-x-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm shrink-0"
                style={{ background: 'linear-gradient(135deg, #7C6FFF, #00D8FF)' }}
              >
                {initials}
              </div>
              <div className="hidden lg:block min-w-0">
                <p className="font-sans font-semibold text-[14px] text-theme-text truncate leading-tight">
                  {user?.name || 'Shivam Rai'}
                </p>
                <p className="font-sans text-[12px] text-theme-textSecondary truncate mt-0.5">
                  {user?.email || 'you@domain.com'}
                </p>
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="py-3 space-y-0.5">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={item.label}
                  className={({ isActive }) =>
                    `flex items-center justify-center lg:justify-start space-x-3 px-4 py-2.5 text-[14px] font-medium transition-all duration-150 border-l-[3px] ${
                      isActive
                        ? 'text-theme-primary border-l-theme-primary bg-[#7C6FFF]/[0.12]'
                        : 'text-theme-textSecondary border-l-transparent hover:text-theme-text hover:bg-[#7C6FFF]/[0.08]'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="hidden lg:inline">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Controls: Theme Switch + Logout */}
        <div className="p-3 lg:p-4 border-t border-theme-border space-y-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-center lg:justify-between px-2.5 py-2 rounded-lg text-[13px] font-medium text-theme-textSecondary hover:text-theme-text hover:bg-[#7C6FFF]/[0.06] transition-colors"
            title="Switch theme"
          >
            <span className="flex items-center space-x-2.5">
              {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span className="hidden lg:inline">{theme === 'dark' ? 'Dark' : 'Light'}</span>
            </span>
            <span
              className={`hidden lg:inline-flex w-9 h-5 rounded-full p-0.5 transition-colors ${
                theme === 'dark' ? 'bg-theme-primary' : 'bg-[#D2D2E6]'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  theme === 'dark' ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center lg:justify-start space-x-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-theme-textSecondary hover:text-[#FF6B9D] transition-colors"
            title="Log out"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">Log out</span>
          </button>
        </div>
      </aside>

      {/* =========================================
          MAIN CONTENT AREA
          ========================================= */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* =========================================
          MOBILE BOTTOM TAB BAR
          ========================================= */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-theme-border flex items-center justify-around py-2 px-1"
        style={{ backgroundColor: theme === 'dark' ? '#0C0C15' : '#FFFFFF' }}
      >
        {navLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
                  isActive ? 'text-theme-primary' : 'text-theme-textSecondary'
                }`
              }
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{item.label.split(' ')[0]}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};
