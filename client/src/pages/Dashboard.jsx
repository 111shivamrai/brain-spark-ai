import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  FileText,
  PenTool,
  GraduationCap,
  ArrowRight,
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
    mindchat: 'Not used yet',
    paperbrain: 'Not used yet',
    contentforge: 'Not used yet',
    studyroom: 'Not used yet',
  });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formatShortDate = (dateStr) => {
    if (!dateStr) return 'Not used yet';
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
          mindchat: history.length ? formatShortDate(history[history.length - 1].timestamp) : 'Not used yet',
          paperbrain: papers.length ? formatShortDate(papers[papers.length - 1].createdAt) : 'Not used yet',
          contentforge: items.length ? formatShortDate(items[items.length - 1].createdAt) : 'Not used yet',
          studyroom: sessions.length ? formatShortDate(sessions[sessions.length - 1].createdAt) : 'Not used yet',
        });

        const actList = [];
        history
          .filter((m) => m.role === 'user')
          .slice(-2)
          .forEach((m) =>
            actList.push({
              title: `Asked MindChat: "${m.content.slice(0, 48)}${m.content.length > 48 ? '...' : ''}"`,
              time: m.timestamp,
              icon: MessageSquare,
              color: '#7C6FFF',
              link: '/dashboard/mindchat',
            })
          );

        papers.slice(-2).forEach((p) =>
          actList.push({
            title: `Analyzed paper: ${p.title || p.fileName}`,
            time: p.createdAt,
            icon: FileText,
            color: '#00D8FF',
            link: '/dashboard/paperbrain',
          })
        );

        items.slice(-2).forEach((c) =>
          actList.push({
            title: `Created ${c.type} on "${c.topic}"`,
            time: c.createdAt,
            icon: PenTool,
            color: '#F59E0B',
            link: '/dashboard/contentforge',
          })
        );

        sessions.slice(-2).forEach((s) =>
          actList.push({
            title: `Study session: "${s.topic}"`,
            time: s.createdAt,
            icon: GraduationCap,
            color: '#00E5A0',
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
      description: 'Reads your goals and last 30 messages before answering. No generic advice.',
      accent: '#7C6FFF',
      to: '/dashboard/mindchat',
      last: lastUsed.mindchat,
    },
    {
      name: 'PaperBrain',
      description: 'Drop any PDF up to 20MB for an eight-section breakdown and follow-up Q&A.',
      accent: '#00D8FF',
      to: '/dashboard/paperbrain',
      last: lastUsed.paperbrain,
    },
    {
      name: 'ContentForge',
      description: 'Ten formats, five tones, three lengths. Write posts, scripts, emails, or code.',
      accent: '#F59E0B',
      to: '/dashboard/contentforge',
      last: lastUsed.contentforge,
    },
    {
      name: 'Study Room',
      description: 'Turn notes or topics into 10 quiz questions, 15 flashcards, and a mind map.',
      accent: '#00E5A0',
      to: '/dashboard/studyroom',
      last: lastUsed.studyroom,
    },
  ];

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const firstName = user?.name ? user.name.split(' ')[0] : 'there';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-10"
    >
      {/* Top Greeting Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="font-heading font-bold text-[24px] text-theme-text">
            {getGreeting()}, {firstName} 👋
          </h1>
          <p className="text-[14px] text-theme-textSecondary mt-1">
            Here&apos;s your workspace. Pick up where you left off.
          </p>
        </div>
        <div className="text-[14px] text-theme-textSecondary">{todayFormatted}</div>
      </div>

      {/* Feature Launch Cards (2x2 Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {featureCards.map((card) => (
          <div
            key={card.name}
            className="surface-card rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg group border-l-[3px] border-l-transparent"
            style={{ '--hover-accent': card.accent }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderLeftColor = card.accent;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderLeftColor = 'transparent';
            }}
          >
            {/* Top 3px Color Bar */}
            <div className="h-[3px] w-full" style={{ backgroundColor: card.accent }} />

            <div className="p-6 flex flex-col justify-between min-h-[168px]">
              <div>
                <h2 className="font-heading font-bold text-[18px] text-theme-text">
                  {card.name}
                </h2>
                <p className="mt-2 text-[14px] text-theme-textSecondary leading-relaxed line-clamp-2">
                  {card.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between pt-3 border-t border-theme-border">
                <span className="text-[12px] text-theme-textSecondary">
                  Last used: {card.last}
                </span>
                <Link
                  to={card.to}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold transition-colors"
                  style={{ color: card.accent }}
                >
                  <span>Launch</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats Row (4 horizontal items with vertical dividers, NOT cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-theme-border border-y border-theme-border py-5">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="px-4 py-2 space-y-2">
              <div className="h-7 w-12 rounded skeleton" />
              <div className="h-3 w-28 rounded skeleton" />
            </div>
          ))
        ) : (
          <>
            <div className="px-4 py-2">
              <div className="font-heading font-bold text-[28px] leading-none text-theme-text">
                {stats.chats}
              </div>
              <div className="text-[12px] text-theme-textSecondary mt-1.5">
                Total Conversations
              </div>
            </div>
            <div className="px-4 py-2">
              <div className="font-heading font-bold text-[28px] leading-none text-theme-text">
                {stats.papers}
              </div>
              <div className="text-[12px] text-theme-textSecondary mt-1.5">
                Papers Analyzed
              </div>
            </div>
            <div className="px-4 py-2">
              <div className="font-heading font-bold text-[28px] leading-none text-theme-text">
                {stats.content}
              </div>
              <div className="text-[12px] text-theme-textSecondary mt-1.5">
                Content Created
              </div>
            </div>
            <div className="px-4 py-2">
              <div className="font-heading font-bold text-[28px] leading-none text-theme-text">
                {stats.study}
              </div>
              <div className="text-[12px] text-theme-textSecondary mt-1.5">
                Study Sessions
              </div>
            </div>
          </>
        )}
      </div>

      {/* Recent Activity */}
      <div>
        <h3 className="font-sans font-semibold text-[12px] uppercase tracking-[0.06em] text-theme-textSecondary mb-3">
          Recent
        </h3>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-11 rounded-lg skeleton" />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="py-8 text-sm text-theme-textSecondary border border-dashed border-theme-border rounded-xl text-center">
            No activity yet. Open any tool above to start your first session.
          </div>
        ) : (
          <div className="divide-y divide-theme-border border-y border-theme-border">
            {activities.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Link
                  key={idx}
                  to={item.link}
                  className="h-11 px-3 flex items-center justify-between hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" style={{ color: item.color }} />
                    <span className="text-[14px] text-theme-text truncate">{item.title}</span>
                  </div>
                  <span className="text-[12px] text-theme-textSecondary shrink-0 ml-4">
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
