import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  FileText,
  Pen,
  BookOpen,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore.js';
import api from '../utils/api.js';

export const Dashboard = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    chats: 0,
    papers: 0,
    content: 0,
    study: 0,
  });
  const [lastUsed, setLastUsed] = useState({
    mindchat: 'Never opened',
    paperbrain: 'Never opened',
    contentforge: 'Never opened',
    studyroom: 'Never opened',
  });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formatShortDate = (dateStr) => {
    if (!dateStr) return 'Never opened';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'Recently';
    }
  };

  const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return formatShortDate(dateStr);
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user?.uid) {
        setLoading(false);
        return;
      }
      try {
        const [chatRes, paperRes, contentRes, studyRes] = await Promise.allSettled([
          api.get(`/chat/history/${user.uid}`),
          api.get(`/paper/history/${user.uid}`),
          api.get(`/content/saved/${user.uid}`),
          api.get(`/study/sessions/${user.uid}`),
        ]);

        const history = chatRes.status === 'fulfilled' ? chatRes.value.data.history || [] : [];
        const papers = paperRes.status === 'fulfilled' ? paperRes.value.data.papers || [] : [];
        const items = contentRes.status === 'fulfilled' ? contentRes.value.data.items || [] : [];
        const sessions = studyRes.status === 'fulfilled' ? studyRes.value.data.sessions || [] : [];

        setStats({
          chats: history.filter((m) => m.role === 'user').length,
          papers: papers.length,
          content: items.length,
          study: sessions.length,
        });

        setLastUsed({
          mindchat: history.length
            ? `Last used: ${formatShortDate(history[history.length - 1].timestamp)}`
            : 'Never opened',
          paperbrain: papers.length
            ? `Last used: ${formatShortDate(papers[papers.length - 1].createdAt)}`
            : 'Never opened',
          contentforge: items.length
            ? `Last used: ${formatShortDate(items[items.length - 1].createdAt)}`
            : 'Never opened',
          studyroom: sessions.length
            ? `Last used: ${formatShortDate(sessions[sessions.length - 1].createdAt)}`
            : 'Never opened',
        });

        const actList = [];
        history
          .filter((m) => m.role === 'user')
          .slice(-2)
          .forEach((m) =>
            actList.push({
              title: `MindChat: "${m.content.slice(0, 48)}${m.content.length > 48 ? '...' : ''}"`,
              time: m.timestamp,
              icon: MessageSquare,
              color: '#2563EB',
              link: '/dashboard/mindchat',
            })
          );

        papers.slice(-2).forEach((p) =>
          actList.push({
            title: `PaperBrain: ${p.title || p.fileName}`,
            time: p.createdAt,
            icon: FileText,
            color: '#0D9488',
            link: '/dashboard/paperbrain',
          })
        );

        items.slice(-2).forEach((c) =>
          actList.push({
            title: `ContentForge: ${c.topic}`,
            time: c.createdAt,
            icon: Pen,
            color: '#D97706',
            link: '/dashboard/contentforge',
          })
        );

        sessions.slice(-2).forEach((s) =>
          actList.push({
            title: `Study Room: ${s.topic}`,
            time: s.createdAt,
            icon: BookOpen,
            color: '#E11D48',
            link: '/dashboard/studyroom',
          })
        );

        actList.sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0));
        setActivities(actList.slice(0, 5));
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user?.uid]);

  const featureCards = [
    {
      name: 'MindChat',
      description: 'Personalized advice — knows your goals and past conversations.',
      accent: '#2563EB',
      icon: MessageSquare,
      to: '/dashboard/mindchat',
      last: lastUsed.mindchat,
    },
    {
      name: 'PaperBrain',
      description: 'Upload a PDF. Get an 8-section structured analysis.',
      accent: '#0D9488',
      icon: FileText,
      to: '/dashboard/paperbrain',
      last: lastUsed.paperbrain,
    },
    {
      name: 'ContentForge',
      description: 'Code, scripts, emails, posts — 10 content types.',
      accent: '#D97706',
      icon: Pen,
      to: '/dashboard/contentforge',
      last: lastUsed.contentforge,
    },
    {
      name: 'Study Room',
      description: 'Quiz, flashcards, and mind map from any topic.',
      accent: '#E11D48',
      icon: BookOpen,
      to: '/dashboard/studyroom',
      last: lastUsed.studyroom,
    },
  ];

  const todayFormatted = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const firstName = user?.name ? user.name.split(' ')[0] : 'there';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="max-w-[1120px] mx-auto px-5 sm:px-8 py-6 space-y-6"
    >
      {/* Top Bar */}
      <div className="min-h-[60px] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="font-heading font-bold text-[22px] text-theme-text leading-tight">
            {getGreeting()}, {firstName}.
          </h1>
          <p className="text-[14px] text-theme-textSecondary mt-0.5">
            Here&apos;s your workspace.
          </p>
        </div>
        <div className="text-[13px] text-theme-textSecondary">{todayFormatted}</div>
      </div>

      {/* Feature Cards (2x2 Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {featureCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.name}
              className="group bg-theme-s1 dark:bg-theme-s2 border border-theme-border rounded-[12px] overflow-hidden transition-all duration-200 hover:-translate-y-[2px] hover:shadow-md flex flex-col justify-between"
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = card.accent;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '';
              }}
            >
              {/* Colored 3px Top Accent Line */}
              <div className="h-[3px] w-full" style={{ backgroundColor: card.accent }} />

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${card.accent}1A` }}
                    >
                      <Icon className="w-[18px] h-[18px]" style={{ color: card.accent }} />
                    </div>
                    <h2 className="font-heading font-semibold text-[16px] text-theme-text">
                      {card.name}
                    </h2>
                  </div>
                  <p className="mt-3 text-[14px] text-theme-textSecondary truncate">
                    {card.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <span className="text-[12px] text-theme-textMuted">{card.last}</span>
                  <Link
                    to={card.to}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2563EB] hover:underline"
                  >
                    <span>Open</span>
                    <span className="inline-block transition-transform duration-150 group-hover:translate-x-[3px]">
                      →
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stats Card Container (4 centered items with vertical dividers) */}
      <div className="bg-theme-s1 dark:bg-theme-s2 border border-theme-border rounded-[12px] px-7 py-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-theme-border">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="px-4 py-2 flex flex-col items-center space-y-2">
                <div className="h-8 w-12 rounded-[6px] skeleton" />
                <div className="h-3 w-24 rounded-[4px] skeleton" />
              </div>
            ))
          ) : (
            <>
              <div className="px-4 py-1 text-center">
                <div className="font-heading font-bold text-[32px] leading-none text-theme-text">
                  {stats.chats}
                </div>
                <div className="text-[12px] text-theme-textSecondary mt-1">Total Chats</div>
              </div>
              <div className="px-4 py-1 text-center">
                <div className="font-heading font-bold text-[32px] leading-none text-theme-text">
                  {stats.papers}
                </div>
                <div className="text-[12px] text-theme-textSecondary mt-1">Papers Analyzed</div>
              </div>
              <div className="px-4 py-1 text-center">
                <div className="font-heading font-bold text-[32px] leading-none text-theme-text">
                  {stats.content}
                </div>
                <div className="text-[12px] text-theme-textSecondary mt-1">Content Created</div>
              </div>
              <div className="px-4 py-1 text-center">
                <div className="font-heading font-bold text-[32px] leading-none text-theme-text">
                  {stats.study}
                </div>
                <div className="text-[12px] text-theme-textSecondary mt-1">Study Sessions</div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Recent Activity (Rows, NO cards) */}
      <div>
        <h3 className="font-sans font-semibold text-[11px] uppercase tracking-[0.07em] text-theme-textSecondary mb-3">
          Recent
        </h3>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-11 rounded-[6px] skeleton" />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <p className="text-[14px] text-theme-textSecondary py-4">
            No sessions yet. Open any tool above to start.
          </p>
        ) : (
          <div>
            {activities.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Link
                  key={idx}
                  to={item.link}
                  className="h-[44px] px-3 rounded-[6px] flex items-center justify-between hover:bg-theme-s2 transition-colors"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <Icon className="w-[14px] h-[14px] shrink-0" style={{ color: item.color }} />
                    <span className="text-[14px] text-theme-text truncate">{item.title}</span>
                  </div>
                  <span className="text-[12px] text-theme-textMuted shrink-0 ml-4">
                    {timeAgo(item.time)}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};
