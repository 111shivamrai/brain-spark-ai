import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  Pen,
  BookOpen,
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

  const primaryLinks = [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard, end: true },
    { to: '/dashboard/mindchat', label: 'MindChat', icon: MessageSquare },
    { to: '/dashboard/paperbrain', label: 'PaperBrain', icon: FileText },
    { to: '/dashboard/contentforge', label: 'ContentForge', icon: Pen },
    { to: '/dashboard/studyroom', label: 'Study Room', icon: BookOpen },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="min-h-screen bg-theme-bg flex text-theme-text">
      {/* =========================================
          SIDEBAR (220px desktop, 56px tablet, hidden mobile)
          ========================================= */}
      <aside
        className="hidden md:flex flex-col justify-between md:w-[56px] lg:w-[220px] shrink-0 border-r border-theme-border"
        style={{
          backgroundColor: theme === 'dark' ? '#12121E' : '#FFFFFF',
          boxShadow: theme === 'light' ? '2px 0 8px rgba(0,0,0,0.04)' : 'none',
        }}
      >
        <div>
          {/* User Section */}
          <div className="py-5 px-2 lg:px-4 border-b border-theme-border flex items-center justify-center lg:justify-start">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white font-heading font-bold text-[15px] shrink-0"
              style={{ background: 'linear-gradient(135deg, #2563EB, #0D9488)' }}
            >
              {initial}
            </div>
            <div className="hidden lg:block ml-[10px] min-w-0">
              <p className="font-sans font-semibold text-[14px] text-theme-text truncate leading-tight">
                {user?.name || 'Shivam Rai'}
              </p>
              <p className="font-sans text-[12px] text-theme-textSecondary truncate mt-0.5">
                {user?.email || 'you@domain.com'}
              </p>
            </div>
          </div>

          {/* Primary Nav */}
          <nav className="px-2 py-3">
            {primaryLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={item.label}
                  className={({ isActive }) =>
                    `my-1 flex items-center justify-center lg:justify-start gap-[10px] px-[10px] py-2 text-[14px] font-medium transition-colors duration-150 ${
                      isActive
                        ? 'text-[#2563EB] bg-[#2563EB]/[0.1] border-l-2 border-l-[#2563EB] rounded-r-[6px] rounded-l-none'
                        : 'text-theme-textSecondary hover:text-theme-text hover:bg-theme-s2 border-l-2 border-l-transparent rounded-[6px]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden lg:inline">{item.label}</span>
                </NavLink>
              );
            })}

            <div className="my-3 border-t border-theme-border" />

            <NavLink
              to="/dashboard/settings"
              title="Settings"
              className={({ isActive }) =>
                `my-1 flex items-center justify-center lg:justify-start gap-[10px] px-[10px] py-2 text-[14px] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-[#2563EB] bg-[#2563EB]/[0.1] border-l-2 border-l-[#2563EB] rounded-r-[6px] rounded-l-none'
                    : 'text-theme-textSecondary hover:text-theme-text hover:bg-theme-s2 border-l-2 border-l-transparent rounded-[6px]'
                }`
              }
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span className="hidden lg:inline">Settings</span>
            </NavLink>

            <div className="my-3 border-t border-theme-border" />

            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="w-full my-1 flex items-center justify-center lg:justify-start gap-[10px] px-[10px] py-2 rounded-[6px] text-[14px] font-medium text-[#E11D48] hover:bg-[#E11D48]/[0.08] transition-colors duration-150"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="hidden lg:inline">Logout</span>
            </button>
          </nav>
        </div>

        {/* Bottom Theme Toggle Switch (36px x 20px) */}
        <div className="p-3 lg:px-4 lg:py-4 border-t border-theme-border">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-center lg:justify-between text-[11px] text-theme-textSecondary hover:text-theme-text transition-colors"
            title="Toggle theme"
          >
            <span className="flex items-center gap-1.5">
              {theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span className="hidden lg:inline">{theme === 'dark' ? 'Dark' : 'Light'}</span>
            </span>
            <span
              className={`hidden lg:inline-flex items-center w-[36px] h-[20px] rounded-full p-0.5 transition-colors ${
                theme === 'dark' ? 'bg-[#2563EB]' : 'bg-[#D0D0E2]'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full bg-white transition-transform duration-150 ${
                  theme === 'dark' ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        </div>
      </aside>

      {/* =========================================
          MAIN CONTENT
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
        style={{ backgroundColor: theme === 'dark' ? '#0D0D18' : '#FFFFFF' }}
      >
        {primaryLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center px-2 py-1 rounded-[6px] text-[11px] font-medium transition-colors ${
                  isActive ? 'text-[#2563EB]' : 'text-theme-textSecondary'
                }`
              }
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
        <NavLink
          to="/dashboard/settings"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center px-2 py-1 rounded-[6px] text-[11px] font-medium transition-colors ${
              isActive ? 'text-[#2563EB]' : 'text-theme-textSecondary'
            }`
          }
        >
          <Settings className="w-4 h-4 mb-0.5" />
          <span>Settings</span>
        </NavLink>
      </nav>
    </div>
  );
};
