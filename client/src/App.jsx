import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { useThemeStore } from './store/useThemeStore.js';
import { useAuthStore } from './store/useAuthStore.js';

import { Landing } from './pages/Landing.jsx';
import { Auth } from './pages/Auth.jsx';
import { DashboardLayout } from './components/DashboardLayout.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { MindChat } from './pages/MindChat.jsx';
import { PaperBrain } from './pages/PaperBrain.jsx';
import { ContentForge } from './pages/ContentForge.jsx';
import { StudyRoom } from './pages/StudyRoom.jsx';
import { Settings } from './pages/Settings.jsx';

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, token } = useAuthStore();
  if (!token || !user) {
    return <Navigate to="/auth" replace />;
  }
  return children;
};

export function App() {
  const { theme } = useThemeStore();
  const { refreshProfile, token } = useAuthStore();

  useEffect(() => {
    // Apply initial theme class
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
  }, [theme]);

  useEffect(() => {
    if (token) {
      refreshProfile();
    }
  }, [token, refreshProfile]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: theme === 'dark' ? '#131320' : '#FFFFFF',
            color: theme === 'dark' ? '#F0F0FF' : '#111128',
            border: theme === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E2EE',
            fontSize: '13px',
            borderRadius: '10px',
            boxShadow: theme === 'dark' ? '0 8px 24px rgba(0,0,0,0.5)' : '0 4px 16px rgba(0,0,0,0.08)',
          },
        }}
      />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />

        {/* Protected Dashboard Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="mindchat" element={<MindChat />} />
          <Route path="paperbrain" element={<PaperBrain />} />
          <Route path="contentforge" element={<ContentForge />} />
          <Route path="studyroom" element={<StudyRoom />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
